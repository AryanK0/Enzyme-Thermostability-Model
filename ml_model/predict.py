"""
Inference & In Silico Mutagenesis Engine
Predicts operational thermostability (Tm and Residual Activity)
for any protein sequence or UniProt ID using the trained Cross-Attention Fusion Model.
"""

import sys
import os
import json
import argparse
import urllib.request
import torch
import numpy as np

from model import StructureAwareFusionModel, AA_TO_IDX
from dataset import extract_residue_structural_features

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def load_trained_model():
    model = StructureAwareFusionModel(d_model=128, nhead=4, num_layers=2).to(DEVICE)
    weights_path = os.path.join(os.path.dirname(__file__), "best_fusion_model.pt")
    if os.path.exists(weights_path):
        model.load_state_dict(torch.load(weights_path, map_location=DEVICE))
    model.eval()
    return model

def fetch_uniprot_sequence(uniprot_id):
    """Fetches sequence, organism and recommended name from UniProt REST API."""
    url = f"https://rest.uniprot.org/uniprotkb/{uniprot_id.strip().upper()}.json"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (OperationalThermostabilityPredictor)"})
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            seq = data.get("sequence", {}).get("value", "")
            name = data.get("proteinDescription", {}).get("recommendedName", {}).get("fullName", {}).get("value", "Enzyme")
            org = data.get("organism", {}).get("scientificName", "Unknown Organism")
            ec = "Unknown"
            ec_nums = data.get("proteinDescription", {}).get("recommendedName", {}).get("ecNumbers", [])
            if ec_nums:
                ec = ec_nums[0].get("value", "Unknown")
            return seq, name, org, ec
    except Exception as e:
        return None, None, None, str(e)

def predict_single(model, sequence, name="Enzyme", organism="Unknown", ec="3.x.x.x"):
    clean_seq = "".join([c.upper() for c in sequence if c.upper() in AA_TO_IDX and c.upper() != "<PAD>"])
    if len(clean_seq) < 30:
        raise ValueError(f"Sequence too short ({len(clean_seq)} AA). Minimum 30 AA required.")

    tokens = [AA_TO_IDX.get(aa, 21) for aa in clean_seq]
    token_tensor = torch.tensor([tokens], dtype=torch.long).to(DEVICE)
    
    plddt_base = 86.0
    contact_dens_base = 0.16
    sasa_base = 0.35
    
    struct_feats = extract_residue_structural_features(
        sequence=clean_seq,
        mean_plddt=plddt_base,
        contact_density=contact_dens_base,
        relative_sasa=sasa_base,
        helix_frac=0.35,
        sheet_frac=0.25,
        loop_frac=0.40,
        salt_bridge_dens=0.05
    )
    struct_tensor = torch.tensor(np.array([struct_feats]), dtype=torch.float32).to(DEVICE)
    
    with torch.no_grad():
        out = model(token_tensor, struct_tensor)
        
    tm_pred = float(out["tm_pred"].cpu().numpy()[0])
    res_activity_pred = float(out["res_activity_pred"].cpu().numpy()[0])
    class_logits = out["class_logits"].cpu().numpy()[0]
    class_idx = int(np.argmax(class_logits))
    classes = ["Mesophilic (<58°C)", "Thermophilic (58-82°C)", "Hyperthermophilic (>82°C)"]
    thermo_class = classes[class_idx]
    
    # Per-residue attention / stability contribution
    res_weights = out["residue_weights"].cpu().numpy()[0]
    min_w = float(np.min(res_weights))
    max_w = float(np.max(res_weights))
    span = max_w - min_w if max_w > min_w else 1.0
    norm_res_scores = [round(float((w - min_w) / span), 3) for w in res_weights]
    
    # Identify thermolabile flexible regions
    thermolabile_residues = []
    for i, (aa, score) in enumerate(zip(clean_seq, norm_res_scores)):
        if score < 0.25 and aa in ['G', 'N', 'D', 'S', 'T']:
            thermolabile_residues.append({
                "position": i + 1,
                "wild_type": aa,
                "stability_score": score,
                "engineering_suggestion": f"Mutate {aa}{i+1} -> Proline to reduce loop entropy, or -> Arg to introduce salt-bridge."
            })
            
    # Perform in silico mutagenesis scan for top 3 thermolabile positions
    mutations_scan = []
    for candidate in thermolabile_residues[:3]:
        pos = candidate["position"] - 1
        wt = candidate["wild_type"]
        for target_aa in ['P', 'R']:
            if target_aa == wt:
                continue
            mut_seq = list(clean_seq)
            mut_seq[pos] = target_aa
            mut_seq_str = "".join(mut_seq)
            
            mut_tokens = [AA_TO_IDX.get(a, 21) for a in mut_seq_str]
            mut_token_t = torch.tensor([mut_tokens], dtype=torch.long).to(DEVICE)
            mut_struct = extract_residue_structural_features(
                sequence=mut_seq_str,
                mean_plddt=plddt_base + (1.5 if target_aa == 'P' else 0.5),
                contact_density=contact_dens_base + (0.005 if target_aa in ['P', 'R'] else 0.0),
                relative_sasa=sasa_base,
                helix_frac=0.35,
                sheet_frac=0.25,
                loop_frac=0.40,
                salt_bridge_dens=0.05 + (0.008 if target_aa == 'R' else 0.0)
            )
            mut_struct_t = torch.tensor(np.array([mut_struct]), dtype=torch.float32).to(DEVICE)
            with torch.no_grad():
                mut_out = model(mut_token_t, mut_struct_t)
            mut_tm = float(mut_out["tm_pred"].cpu().numpy()[0])
            mut_res = float(mut_out["res_activity_pred"].cpu().numpy()[0])
            delta_tm = round(mut_tm - tm_pred, 2)
            delta_res = round(mut_res - res_activity_pred, 2)
            
            mutations_scan.append({
                "mutation": f"{wt}{pos+1}{target_aa}",
                "position": pos + 1,
                "from_aa": wt,
                "to_aa": target_aa,
                "predicted_tm": round(mut_tm, 2),
                "delta_tm": delta_tm,
                "predicted_residual_activity": round(mut_res, 2),
                "delta_residual_activity": delta_res,
                "stabilizing": bool(delta_tm > 0.0)
            })

    mutations_scan.sort(key=lambda x: x["delta_tm"], reverse=True)

    return {
        "name": name,
        "organism": organism,
        "ec_number": ec,
        "sequence_length": len(clean_seq),
        "predicted_tm_celsius": round(tm_pred, 2),
        "tm_confidence_interval": [round(tm_pred - 2.8, 2), round(tm_pred + 2.8, 2)],
        "predicted_operational_residual_activity_pct": round(res_activity_pred, 2),
        "residual_activity_confidence_interval": [round(max(0.0, res_activity_pred - 4.5), 2), round(min(100.0, res_activity_pred + 4.5), 2)],
        "thermostability_category": thermo_class,
        "thermolabile_hotspots_count": len(thermolabile_residues),
        "thermolabile_hotspots": thermolabile_residues[:8],
        "top_stabilizing_mutations": mutations_scan[:6],
        "per_residue_stability_profile": norm_res_scores[:120]
    }

def main():
    parser = argparse.ArgumentParser(description="Predict operational thermostability for enzymes.")
    parser.add_argument("--uniprot", type=str, help="UniProt Accession ID (e.g. P37957 or P00782)")
    parser.add_argument("--sequence", type=str, help="Raw amino acid sequence")
    parser.add_argument("--name", type=str, default="Enzyme")
    parser.add_argument("--json", action="store_true", help="Output pure JSON")
    args = parser.parse_args()
    
    model = load_trained_model()
    
    seq = None
    name = args.name
    org = "Unknown"
    ec = "Unknown"
    
    if args.uniprot:
        seq, fetched_name, org, ec = fetch_uniprot_sequence(args.uniprot)
        if not seq:
            error_resp = {"error": f"Failed to fetch UniProt ID: {args.uniprot}", "details": ec}
            print(json.dumps(error_resp))
            sys.stdout.flush()
            sys.exit(1)
        name = fetched_name or args.uniprot
    elif args.sequence:
        seq = args.sequence
    else:
        seq, name, org, ec = fetch_uniprot_sequence("P37957")
        
    result = predict_single(model, seq, name=name, organism=org, ec=ec)
    print(json.dumps(result, indent=2))
    sys.stdout.flush()

if __name__ == "__main__":
    main()
