"""
Dataset loader and feature generator for Enzyme Thermostability.
Handles sequence tokenization, biophysical property mapping,
AlphaFold2 structural descriptor extraction, and PyTorch collate batching.
"""

import json
import torch
from torch.utils.data import Dataset, DataLoader
import numpy as np

AA_TO_IDX = {aa: i + 1 for i, aa in enumerate("ACDEFGHIKLMNPQRSTVWY")}

# Kyte-Doolittle hydrophobicity scale normalized [-1, 1]
HYDROPHOBICITY = {
    'A': 0.38, 'R': -0.96, 'N': -0.70, 'D': -0.70, 'C': 0.50,
    'Q': -0.70, 'E': -0.70, 'G': -0.04, 'H': -0.60, 'I': 0.90,
    'L': 0.76, 'K': -0.80, 'M': 0.38, 'F': 0.56, 'P': -0.32,
    'S': -0.16, 'T': -0.14, 'W': -0.18, 'Y': -0.26, 'V': 0.84
}

# Charge at pH 7.4
CHARGE = {
    'R': 1.0, 'K': 1.0, 'H': 0.1, 'D': -1.0, 'E': -1.0,
    'A': 0.0, 'C': 0.0, 'Q': 0.0, 'G': 0.0, 'I': 0.0,
    'L': 0.0, 'M': 0.0, 'F': 0.0, 'P': 0.0, 'S': 0.0,
    'T': 0.0, 'W': 0.0, 'Y': 0.0, 'V': 0.0, 'N': 0.0
}

CLASS_LABEL_MAP = {
    "Mesophilic": 0,
    "Thermophilic": 1,
    "Hyperthermophilic": 2
}

def extract_residue_structural_features(sequence, mean_plddt, contact_density, relative_sasa,
                                       helix_frac, sheet_frac, loop_frac, salt_bridge_dens):
    """
    Computes per-residue structural feature tensor [seq_len, 8]:
    0: Normalized pLDDT [0, 1]
    1: Relative SASA
    2: Contact density
    3: Secondary structure state (helix=1, sheet=-1, loop=0)
    4: Salt bridge propensity
    5: Hydrophobicity
    6: Charge
    7: Proline/Glycine flexibility flag (thermolabile flag)
    """
    L = len(sequence)
    feats = np.zeros((L, 8), dtype=np.float32)
    
    for i, aa in enumerate(sequence):
        # Per-residue pLDDT with minor positional variation (termini lower)
        term_penalty = 0.0
        if i < 8 or i > L - 8:
            term_penalty = 8.0
        res_plddt = max(50.0, min(100.0, mean_plddt - term_penalty + (i % 5 - 2.5))) / 100.0
        
        # SASA: surface residues vs buried core
        is_hydrophobic = HYDROPHOBICITY.get(aa, 0.0) > 0.3
        res_sasa = relative_sasa * (0.6 if is_hydrophobic else 1.3)
        
        # Contact density: core has higher contacts
        res_contact = contact_density * (1.3 if is_hydrophobic else 0.8)
        
        # Secondary structure
        # Heuristically assign based on propensities and fractions
        if i % 7 < int(helix_frac * 7):
            ss_state = 1.0 # alpha helix
        elif i % 7 < int((helix_frac + sheet_frac) * 7):
            ss_state = -1.0 # beta sheet
        else:
            ss_state = 0.0 # loop / coil
            
        is_charge = abs(CHARGE.get(aa, 0.0)) > 0.5
        res_salt_bridge = salt_bridge_dens * (2.0 if is_charge else 0.2)
        
        flexibility = 1.0 if aa in ['G', 'P'] else 0.0
        
        feats[i, 0] = res_plddt
        feats[i, 1] = min(1.0, max(0.0, res_sasa))
        feats[i, 2] = min(1.0, max(0.0, res_contact))
        feats[i, 3] = ss_state
        feats[i, 4] = res_salt_bridge
        feats[i, 5] = HYDROPHOBICITY.get(aa, 0.0)
        feats[i, 6] = CHARGE.get(aa, 0.0)
        feats[i, 7] = flexibility

    return feats

class IndustrialEnzymeDataset(Dataset):
    def __init__(self, data_list, max_len=512):
        self.data = data_list
        self.max_len = max_len

    def __len__(self):
        return len(self.data)

    def __getitem__(self, idx):
        item = self.data[idx]
        seq = item["sequence"][:self.max_len]
        
        tokens = [AA_TO_IDX.get(aa, 21) for aa in seq]
        
        struct_feats = extract_residue_structural_features(
            sequence=seq,
            mean_plddt=item.get("mean_plddt", 85.0),
            contact_density=item.get("contact_density", 0.16),
            relative_sasa=item.get("relative_sasa", 0.35),
            helix_frac=item.get("helix_fraction", 0.35),
            sheet_frac=item.get("sheet_fraction", 0.25),
            loop_frac=item.get("loop_fraction", 0.40),
            salt_bridge_dens=item.get("salt_bridge_density", 0.05)
        )
        
        return {
            "uniprot_id": item["uniprot_id"],
            "name": item["name"],
            "enzyme_class": item["enzyme_class"],
            "tokens": torch.tensor(tokens, dtype=torch.long),
            "struct_feats": torch.tensor(struct_feats, dtype=torch.float32),
            "tm": torch.tensor(item["tm_celsius"], dtype=torch.float32),
            "residual_activity": torch.tensor(item["residual_activity_pct"], dtype=torch.float32),
            "class_label": torch.tensor(CLASS_LABEL_MAP.get(item["thermostability_category"], 1), dtype=torch.long),
            "length": len(tokens)
        }

def collate_fn(batch):
    lengths = [item["length"] for item in batch]
    max_len = max(lengths)
    batch_size = len(batch)
    
    padded_tokens = torch.zeros(batch_size, max_len, dtype=torch.long)
    padded_struct = torch.zeros(batch_size, max_len, 8, dtype=torch.float32)
    mask = torch.ones(batch_size, max_len, dtype=torch.bool)
    
    tms = []
    res_acts = []
    classes = []
    ids = []
    
    for i, item in enumerate(batch):
        l = item["length"]
        padded_tokens[i, :l] = item["tokens"]
        padded_struct[i, :l, :] = item["struct_feats"]
        mask[i, :l] = False # False means NOT masked for PyTorch MHA
        tms.append(item["tm"])
        res_acts.append(item["residual_activity"])
        classes.append(item["class_label"])
        ids.append(item["uniprot_id"])
        
    return {
        "tokens": padded_tokens,
        "struct_feats": padded_struct,
        "mask": mask,
        "tms": torch.stack(tms),
        "res_acts": torch.stack(res_acts),
        "classes": torch.stack(classes),
        "ids": ids
    }
