"""
Structure-Aware Protein Language & Structural Feature Cross-Attention Fusion Model
For Predicting Operational Thermostability of Industrial Enzymes
Based on research proposal by Manvi Jain, Sneha Bansal, Khusboo Gaur
"""

import torch
import torch.nn as nn
import torch.nn.functional as F

# Amino acid alphabet
AA_TO_IDX = {aa: i + 1 for i, aa in enumerate("ACDEFGHIKLMNPQRSTVWY")}
AA_TO_IDX["<PAD>"] = 0
AA_TO_IDX["<UNK>"] = 21
VOCAB_SIZE = 22

class PositionalEncoding(nn.Module):
    def __init__(self, d_model, max_len=1024):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2).float() * (-torch.log(torch.tensor(10000.0)) / d_model))
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        self.register_buffer("pe", pe.unsqueeze(0))

    def forward(self, x):
        return x + self.pe[:, :x.size(1)]

class SequenceEncoder(nn.Module):
    """Encodes amino acid sequence tokens using transformer self-attention."""
    def __init__(self, vocab_size=VOCAB_SIZE, d_model=128, nhead=4, num_layers=2, dim_feedforward=256, dropout=0.1):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, d_model, padding_idx=0)
        self.pos_encoder = PositionalEncoding(d_model)
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model, nhead=nhead, dim_feedforward=dim_feedforward,
            dropout=dropout, batch_first=True, activation="gelu"
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.layer_norm = nn.LayerNorm(d_model)

    def forward(self, x, mask=None):
        out = self.embedding(x)
        out = self.pos_encoder(out)
        out = self.transformer(out, src_key_padding_mask=mask)
        return self.layer_norm(out)

class StructureEncoder(nn.Module):
    """
    Encodes AlphaFold2-derived structural descriptors:
    per-residue pLDDT, relative SASA, contact density, secondary structure composition,
    salt bridge potential, hydrophobicity index (input_dim=8)
    """
    def __init__(self, input_dim=8, d_model=128, dropout=0.1):
        super().__init__()
        self.proj = nn.Sequential(
            nn.Linear(input_dim, d_model),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(d_model, d_model)
        )
        self.conv1d = nn.Conv1d(d_model, d_model, kernel_size=3, padding=1)
        self.norm = nn.LayerNorm(d_model)

    def forward(self, struct_feats):
        # struct_feats: [batch, seq_len, 8]
        h = self.proj(struct_feats)
        # Conv along sequence length
        h_conv = self.conv1d(h.transpose(1, 2)).transpose(1, 2)
        return self.norm(h + h_conv)

class CrossAttentionFusionLayer(nn.Module):
    """
    Cross-attention fusion where structural descriptors serve as Keys and Values,
    attending over Sequence token queries (and vice versa).
    Enables sequence representations to be conditioned on 3D spatial conformation.
    """
    def __init__(self, d_model=128, nhead=4, dropout=0.1):
        super().__init__()
        self.mha_struct_to_seq = nn.MultiheadAttention(d_model, nhead, dropout=dropout, batch_first=True)
        self.mha_seq_to_struct = nn.MultiheadAttention(d_model, nhead, dropout=dropout, batch_first=True)
        
        self.norm1 = nn.LayerNorm(d_model)
        self.norm2 = nn.LayerNorm(d_model)
        self.ffn = nn.Sequential(
            nn.Linear(d_model * 2, d_model),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(d_model, d_model)
        )
        self.norm_out = nn.LayerNorm(d_model)

    def forward(self, seq_rep, struct_rep, key_padding_mask=None):
        # Query: Seq, Key/Val: Struct
        fused_seq, attn_weights_seq = self.mha_struct_to_seq(
            query=seq_rep, key=struct_rep, value=struct_rep,
            key_padding_mask=key_padding_mask
        )
        out_seq = self.norm1(seq_rep + fused_seq)

        # Query: Struct, Key/Val: Seq
        fused_struct, attn_weights_struct = self.mha_seq_to_struct(
            query=struct_rep, key=seq_rep, value=seq_rep,
            key_padding_mask=key_padding_mask
        )
        out_struct = self.norm2(struct_rep + fused_struct)

        combined = torch.cat([out_seq, out_struct], dim=-1)
        fused = self.ffn(combined)
        return self.norm_out(seq_rep + fused), attn_weights_seq

class StructureAwareFusionModel(nn.Module):
    """
    Full dual-head operational thermostability predictor.
    Predicts:
    1. Tm (°C) - Melting temperature
    2. Operational Residual Activity (%) after thermal stress
    3. Auxiliary: Thermostability Class (0=Mesophilic, 1=Thermophilic, 2=Hyperthermophilic)
    """
    def __init__(self, d_model=128, nhead=4, num_layers=2, struct_feat_dim=8, dropout=0.1):
        super().__init__()
        self.seq_encoder = SequenceEncoder(vocab_size=VOCAB_SIZE, d_model=d_model, nhead=nhead, num_layers=num_layers, dropout=dropout)
        self.struct_encoder = StructureEncoder(input_dim=struct_feat_dim, d_model=d_model, dropout=dropout)
        self.cross_attention = CrossAttentionFusionLayer(d_model=d_model, nhead=nhead, dropout=dropout)
        
        # Global pooling attention
        self.pool_proj = nn.Linear(d_model, 1)

        # Multi-task heads
        self.tm_head = nn.Sequential(
            nn.Linear(d_model, 64),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(64, 32),
            nn.GELU(),
            nn.Linear(32, 1)
        )
        
        self.res_activity_head = nn.Sequential(
            nn.Linear(d_model, 64),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(64, 32),
            nn.GELU(),
            nn.Linear(32, 1)
        )
        
        self.class_head = nn.Sequential(
            nn.Linear(d_model, 32),
            nn.GELU(),
            nn.Linear(32, 3)
        )

    def forward(self, seq_tokens, struct_feats, mask=None):
        # seq_tokens: [batch, len]
        # struct_feats: [batch, len, 8]
        seq_rep = self.seq_encoder(seq_tokens, mask=mask)
        struct_rep = self.struct_encoder(struct_feats)
        
        fused, attn_weights = self.cross_attention(seq_rep, struct_rep, key_padding_mask=mask)
        
        # Attention-weighted pooling
        pool_weights = F.softmax(self.pool_proj(fused), dim=1)  # [batch, len, 1]
        pooled = torch.sum(fused * pool_weights, dim=1)        # [batch, d_model]
        
        # Regression heads
        tm_pred = self.tm_head(pooled).squeeze(-1)
        # Residual activity bounded [0, 100] via sigmoid
        res_activity_pred = torch.sigmoid(self.res_activity_head(pooled).squeeze(-1)) * 100.0
        class_logits = self.class_head(pooled)
        
        return {
            "tm_pred": tm_pred,
            "res_activity_pred": res_activity_pred,
            "class_logits": class_logits,
            "pooled_embedding": pooled,
            "fused_sequence": fused,
            "attention_weights": attn_weights,
            "residue_weights": pool_weights.squeeze(-1)
        }

class SequenceOnlyBaseline(nn.Module):
    """Baseline 1: Sequence-only PLM / Transformer."""
    def __init__(self, d_model=128, nhead=4, num_layers=2, dropout=0.1):
        super().__init__()
        self.seq_encoder = SequenceEncoder(vocab_size=VOCAB_SIZE, d_model=d_model, nhead=nhead, num_layers=num_layers, dropout=dropout)
        self.pool_proj = nn.Linear(d_model, 1)
        self.tm_head = nn.Sequential(nn.Linear(d_model, 64), nn.GELU(), nn.Linear(64, 1))
        self.res_head = nn.Sequential(nn.Linear(d_model, 64), nn.GELU(), nn.Linear(64, 1))

    def forward(self, seq_tokens, mask=None):
        rep = self.seq_encoder(seq_tokens, mask=mask)
        weights = F.softmax(self.pool_proj(rep), dim=1)
        pooled = torch.sum(rep * weights, dim=1)
        tm = self.tm_head(pooled).squeeze(-1)
        res = torch.sigmoid(self.res_head(pooled).squeeze(-1)) * 100.0
        return {"tm_pred": tm, "res_activity_pred": res}

class StructureOnlyBaseline(nn.Module):
    """Baseline 2: Structure-only MLP (AlphaFold2 descriptors)."""
    def __init__(self, input_dim=8, d_model=128, dropout=0.1):
        super().__init__()
        self.mlp = nn.Sequential(
            nn.Linear(input_dim, d_model),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(d_model, 64),
            nn.GELU()
        )
        self.tm_head = nn.Linear(64, 1)
        self.res_head = nn.Linear(64, 1)

    def forward(self, struct_feats):
        # Average over sequence length
        mean_feats = torch.mean(struct_feats, dim=1)
        h = self.mlp(mean_feats)
        tm = self.tm_head(h).squeeze(-1)
        res = torch.sigmoid(self.res_head(h).squeeze(-1)) * 100.0
        return {"tm_pred": tm, "res_activity_pred": res}
