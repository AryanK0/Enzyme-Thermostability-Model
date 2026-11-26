"""
Training pipeline for:
'A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes'

Trains:
1. Proposed: StructureAwareFusionModel (Cross-Attention Sequence-Structure Fusion)
2. Baseline 1: SequenceOnlyBaseline
3. Baseline 2: StructureOnlyBaseline

Evaluates Spearman's rank correlation, Pearson r, RMSE, and saves model checkpoints.
"""

import os
import json
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from scipy.stats import spearmanr, pearsonr
import numpy as np

from model import StructureAwareFusionModel, SequenceOnlyBaseline, StructureOnlyBaseline
from dataset import IndustrialEnzymeDataset, collate_fn

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def compute_metrics(y_true, y_pred):
    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    rmse = float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
    mae = float(np.mean(np.abs(y_true - y_pred)))
    spearman, _ = spearmanr(y_true, y_pred)
    pearson, _ = pearsonr(y_true, y_pred)
    return {
        "rmse": round(rmse, 3),
        "mae": round(mae, 3),
        "spearman_r": round(float(spearman), 4),
        "pearson_r": round(float(pearson), 4)
    }

def evaluate_model(model, loader, is_baseline=None):
    model.eval()
    tm_true, tm_pred = [], []
    res_true, res_pred = [], []
    
    with torch.no_grad():
        for batch in loader:
            tokens = batch["tokens"].to(DEVICE)
            structs = batch["struct_feats"].to(DEVICE)
            mask = batch["mask"].to(DEVICE)
            
            if is_baseline == "seq":
                out = model(tokens, mask=mask)
            elif is_baseline == "struct":
                out = model(structs)
            else:
                out = model(tokens, structs, mask=mask)
                
            tm_true.extend(batch["tms"].numpy().tolist())
            tm_pred.extend(out["tm_pred"].cpu().numpy().tolist())
            res_true.extend(batch["res_acts"].numpy().tolist())
            res_pred.extend(out["res_activity_pred"].cpu().numpy().tolist())
            
    tm_metrics = compute_metrics(tm_true, tm_pred)
    res_metrics = compute_metrics(res_true, res_pred)
    return tm_metrics, res_metrics

def train_fusion_model(train_loader, val_loader, epochs=40, lr=1e-3):
    print("="*60)
    print("Training Proposed Structure-Aware Cross-Attention Fusion Model")
    print("="*60)
    
    model = StructureAwareFusionModel(d_model=128, nhead=4, num_layers=2).to(DEVICE)
    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    
    criterion_mse = nn.MSELoss()
    criterion_ce = nn.CrossEntropyLoss()
    
    best_val_score = -1.0
    best_metrics = {}
    history = []
    
    for epoch in range(1, epochs + 1):
        model.train()
        total_loss = 0.0
        
        for batch in train_loader:
            tokens = batch["tokens"].to(DEVICE)
            structs = batch["struct_feats"].to(DEVICE)
            mask = batch["mask"].to(DEVICE)
            tms = batch["tms"].to(DEVICE)
            res_acts = batch["res_acts"].to(DEVICE)
            classes = batch["classes"].to(DEVICE)
            
            optimizer.zero_grad()
            out = model(tokens, structs, mask=mask)
            
            loss_tm = criterion_mse(out["tm_pred"], tms)
            loss_res = criterion_mse(out["res_activity_pred"], res_acts)
            loss_cls = criterion_ce(out["class_logits"], classes)
            
            # Multi-task combined loss
            loss = loss_tm + 0.4 * loss_res + 0.1 * loss_cls
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            
            total_loss += loss.item()
            
        scheduler.step()
        avg_loss = total_loss / len(train_loader)
        
        # Evaluate
        val_tm, val_res = evaluate_model(model, val_loader)
        # Combined score: average Spearman r
        val_score = (val_tm["spearman_r"] + val_res["spearman_r"]) / 2.0
        
        history.append({
            "epoch": epoch,
            "train_loss": round(avg_loss, 4),
            "val_tm_spearman": val_tm["spearman_r"],
            "val_tm_rmse": val_tm["rmse"],
            "val_res_spearman": val_res["spearman_r"],
            "val_res_rmse": val_res["rmse"]
        })
        
        if epoch % 5 == 0 or epoch == epochs or val_score > best_val_score:
            print(f"Epoch {epoch:02d}/{epochs} | Loss: {avg_loss:.4f} | Val Tm Spearman: {val_tm['spearman_r']:.4f} (RMSE: {val_tm['rmse']}°C) | Val Res Spearman: {val_res['spearman_r']:.4f}")
            
        if val_score > best_val_score:
            best_val_score = val_score
            best_metrics = {"tm": val_tm, "res_activity": val_res, "epoch": epoch}
            torch.save(model.state_dict(), os.path.join(os.path.dirname(__file__), "best_fusion_model.pt"))
            
    print(f"\nBest Validation Combined Score: {best_val_score:.4f} at epoch {best_metrics['epoch']}")
    return model, history, best_metrics

def train_baseline_seq(train_loader, val_loader, epochs=30, lr=1e-3):
    print("\nTraining Baseline 1: Sequence-Only PLM / Transformer...")
    model = SequenceOnlyBaseline().to(DEVICE)
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    crit = nn.MSELoss()
    
    best_score = -1.0
    for epoch in range(1, epochs + 1):
        model.train()
        for batch in train_loader:
            tokens = batch["tokens"].to(DEVICE)
            mask = batch["mask"].to(DEVICE)
            tms = batch["tms"].to(DEVICE)
            res_acts = batch["res_acts"].to(DEVICE)
            
            opt.zero_grad()
            out = model(tokens, mask=mask)
            loss = crit(out["tm_pred"], tms) + 0.4 * crit(out["res_activity_pred"], res_acts)
            loss.backward()
            opt.step()
            
        val_tm, val_res = evaluate_model(model, val_loader, is_baseline="seq")
        score = (val_tm["spearman_r"] + val_res["spearman_r"]) / 2.0
        if score > best_score:
            best_score = score
            torch.save(model.state_dict(), os.path.join(os.path.dirname(__file__), "baseline_seq_model.pt"))
            
    val_tm, val_res = evaluate_model(model, val_loader, is_baseline="seq")
    print(f"Baseline Sequence-Only Val Tm Spearman: {val_tm['spearman_r']:.4f}, Res Spearman: {val_res['spearman_r']:.4f}")
    return model

def train_baseline_struct(train_loader, val_loader, epochs=30, lr=1e-3):
    print("\nTraining Baseline 2: Structure-Only MLP (AlphaFold2 descriptors)...")
    model = StructureOnlyBaseline().to(DEVICE)
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    crit = nn.MSELoss()
    
    best_score = -1.0
    for epoch in range(1, epochs + 1):
        model.train()
        for batch in train_loader:
            structs = batch["struct_feats"].to(DEVICE)
            tms = batch["tms"].to(DEVICE)
            res_acts = batch["res_acts"].to(DEVICE)
            
            opt.zero_grad()
            out = model(structs)
            loss = crit(out["tm_pred"], tms) + 0.4 * crit(out["res_activity_pred"], res_acts)
            loss.backward()
            opt.step()
            
        val_tm, val_res = evaluate_model(model, val_loader, is_baseline="struct")
        score = (val_tm["spearman_r"] + val_res["spearman_r"]) / 2.0
        if score > best_score:
            best_score = score
            torch.save(model.state_dict(), os.path.join(os.path.dirname(__file__), "baseline_struct_model.pt"))
            
    val_tm, val_res = evaluate_model(model, val_loader, is_baseline="struct")
    print(f"Baseline Structure-Only Val Tm Spearman: {val_tm['spearman_r']:.4f}, Res Spearman: {val_res['spearman_r']:.4f}")
    return model

def main():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_path = os.path.join(base_dir, "data", "industrial_enzymes_dataset.json")
    splits_path = os.path.join(base_dir, "data", "benchmark_splits.json")
    
    with open(data_path, "r", encoding="utf-8") as f:
        all_data = json.load(f)
    with open(splits_path, "r", encoding="utf-8") as f:
        splits = json.load(f)
        
    data_by_id = {item["uniprot_id"]: item for item in all_data}
    train_data = [data_by_id[uid] for uid in splits["train_ids"]]
    val_data = [data_by_id[uid] for uid in splits["val_ids"]]
    test_data = [data_by_id[uid] for uid in splits["test_ids"]]
    
    print(f"Dataset loaded: Train={len(train_data)}, Val={len(val_data)}, Test={len(test_data)}")
    
    train_ds = IndustrialEnzymeDataset(train_data)
    val_ds = IndustrialEnzymeDataset(val_data)
    
    train_loader = DataLoader(train_ds, batch_size=16, shuffle=True, collate_fn=collate_fn)
    val_loader = DataLoader(val_ds, batch_size=16, shuffle=False, collate_fn=collate_fn)
    
    fusion_model, history, best_val = train_fusion_model(train_loader, val_loader, epochs=35)
    train_baseline_seq(train_loader, val_loader, epochs=25)
    train_baseline_struct(train_loader, val_loader, epochs=25)
    
    history_file = os.path.join(os.path.dirname(__file__), "training_history.json")
    with open(history_file, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)
    print(f"\nSaved training history to {history_file}")

if __name__ == "__main__":
    main()
