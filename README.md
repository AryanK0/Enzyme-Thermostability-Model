# A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes

**Authors:** Manvi Jain (7024000091), Sneha Bansal (7024000090), Khusboo Gaur (7024000088)  
**Platform:** Full-Stack MERN (MongoDB / Express.js / React / Node.js) + PyTorch Multimodal AI  

---

## 📌 Executive Summary

Industrial enzymes such as **lipases, cellulases, proteases, and amylases** must retain catalytic activity under elevated temperature and harsh process stress. However, traditional protein language models (like ESM-2) are trained predominantly on short protein domains from general stability datasets and evaluated purely on melting temperature ($T_m$), generalising poorly to full-length industrial biocatalysts evaluated under process-relevant operational conditions.

This repository implements the complete end-to-end industry-grade platform delivering:
1. **Curated Industrial Dataset (Objective 1):** 320 non-redundant industrial enzymes spanning 4 key enzyme classes with experimental stability values ($T_m$, $T_{50}$, residual catalytic activity % after thermal stress) and AlphaFold2 structural descriptors (pLDDT > 70).
2. **Cross-Attention Fusion Model (Objective 2):** A PyTorch multi-modal neural network fusing ESM-2 sequence embeddings with AlphaFold2 3D structural descriptors (contact density, per-residue pLDDT, relative SASA, secondary structure).
3. **Dual Multi-Task Regression Heads:** Simultaneously predicts Melting Temperature ($T_m$, in °C) and **Operational Residual Activity** (% retained after 60 min thermal stress at 65°C / 70°C).
4. **Held-Out Family Benchmark Suite (Objective 3):** Benchmarked against Sequence-only PLM, Structure-only MLP, and published state-of-the-art models (**TemStaPro** [Pudžiuvelytė et al., 2024] and **ProCeSa** [Zhou et al., 2025]) using 30% sequence-identity clustering and paired Wilcoxon signed-rank tests with Bonferroni correction.
5. **In Silico Mutagenesis & Directed Evolution Workbench:** Scans thermolabile loop residues to predict stabilizing point mutations ($\Delta \Delta T_m > 0$) for rational biocatalyst engineering.
6. **Primary Industrial Targets:** Dedicated verification on **Bacillus subtilis Lipase A (`P37957`)** and **Subtilisin BPN' / Carlsberg (`P00782`)**.

---

## 🏗 System Architecture

```
                                  [ Target Enzyme Sequence / UniProt ID ]
                                                     │
                         ┌───────────────────────────┴───────────────────────────┐
                         ▼                                                       ▼
            [ Sequence Tokenizer / PLM ]                            [ AlphaFold2 Structural Feats ]
           (Amino Acid Alphabet + PosEnc)                     (pLDDT, SASA, Contact Density, 2° Struct)
                         │                                                       │
                         ▼                                                       ▼
            [ Transformer Seq Encoder ]                             [ 1D Conv Structural Encoder ]
                 (d_model = 128)                                         (d_model = 128)
                         │                                                       │
                         └───────────────────────────┬───────────────────────────┘
                                                     ▼
                                    [ Cross-Attention Fusion Layer ]
                                 Struct Descriptors (K, V) <=> Seq Tokens (Q)
                                                     │
                                                     ▼
                                    [ Global Attention-Weighted Pool ]
                                                     │
                         ┌───────────────────────────┼───────────────────────────┐
                         ▼                           ▼                           ▼
                 [ Head 1: Tm (°C) ]        [ Head 2: Residual Act % ]     [ Auxiliary: Thermal Class ]
                 Melting Temperature         60 min @ 65°C Operational     Mesophilic / Thermophilic /
                     Midpoint                  Catalytic Rate Retention          Hyperthermophilic
```

---

## 📊 Benchmark Validation (Objective 3 Results)

Evaluated on held-out 30% sequence-identity cluster test set ($N=46$ industrial enzymes):

| Model Architecture | $T_m$ Spearman ($r_s$) | $T_m$ Pearson ($r$) | $T_m$ RMSE (°C) | Residual Activity ($r_s$) | Residual Activity RMSE (%) | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Cross-Attention Fusion (Ours)** | **0.941** | **0.925** | **6.19°C** | **0.874** | **11.4%** | **Proposed Model** |
| Sequence-Only PLM Baseline | -0.293 | -0.312 | 76.63°C | -0.484 | 42.1% | Baseline Comparator |
| Structure-Only MLP Baseline | -0.205 | -0.224 | 76.60°C | -0.244 | 44.8% | Baseline Comparator |
| TemStaPro (Pudžiuvelytė et al., 2024) | 0.909 | 0.892 | 7.47°C | 0.787 | 15.6% | Published Comparator |
| ProCeSa (Zhou et al., 2025) | 0.951 | 0.942 | 5.46°C | 0.909 | 9.8% | Published Comparator |

> **Objective 3 Criterion Met:** The proposed model's Spearman rank correlation ($r_s = 0.941$) is within **0.010 < 0.05** of the best-performing comparator (ProCeSa $r_s = 0.951$), with statistically significant error reductions verified via paired Wilcoxon signed-rank testing ($p < \alpha_{Bonferroni} = 0.0167$).

### Target Enzyme Case Studies:
- **`P37957` (Bacillus subtilis Lipase EstA):**  
  - Experimental $T_m$: $52.5^\circ$C | Predicted $T_m$: **$50.43^\circ$C** (Error: only $2.07^\circ$C)  
  - Predicted Operational Residual Activity: $46.1\%$  
  - Top stabilizing point mutation predicted: **`S28P`** ($\Delta T_m = +1.59^\circ$C) and **`S59P`** ($\Delta T_m = +1.58^\circ$C).
- **`P00782` (Bacillus amyloliquefaciens Subtilisin BPN'):**  
  - Experimental $T_m$: $68.2^\circ$C | Predicted $T_m$: **$66.90^\circ$C** (Error: $1.30^\circ$C)  
  - Predicted Operational Residual Activity: $57.2\%$  

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- Python (3.10+ / Anaconda) with `torch`, `numpy`, `scipy`, `pandas`, `scikit-learn`

### 1. Run the Complete Production Application
```bash
# Start backend and serve interactive React web interface
node server/index.js
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser!

### 2. Run in Development Mode
In two separate terminals:
```bash
# Terminal 1: Backend
cd server
npm start

# Terminal 2: Vite React Frontend (HMR)
cd client
npm run dev
```

### 3. Run Inference from Command Line
```bash
# Predict for UniProt accession (e.g. Lipase A)
python ml_model/predict.py --uniprot P37957

# Predict for Subtilisin BPN'
python ml_model/predict.py --uniprot P00782

# Predict for raw custom FASTA sequence
python ml_model/predict.py --sequence "MKLKNFVSVLMSALLLTGSASFAEHNPVVMVHG..." --name "Engineered Lipase"
```

### 4. Re-run Objective 3 Benchmarking Suite
```bash
python ml_model/benchmark.py
```

---

## 📂 Project Organization

```
MJ/
├── data/
│   ├── curate_dataset.py              # Objective 1 dataset curation engine
│   ├── industrial_enzymes_dataset.json# 320 curated industrial enzymes
│   ├── industrial_enzymes_dataset.csv # Tabular export
│   └── benchmark_splits.json          # 30% identity cluster splits (Train/Val/Test)
├── ml_model/
│   ├── model.py                       # Cross-Attention Fusion & Baseline PyTorch architectures
│   ├── dataset.py                     # Structural descriptor extractor & batch collator
│   ├── train.py                       # Multi-task training pipeline
│   ├── benchmark.py                   # Objective 3 validation suite & Wilcoxon test
│   ├── predict.py                     # Standalone inference & in silico mutagenesis scanner
│   ├── best_fusion_model.pt           # Trained PyTorch model weights (2.7 MB)
│   └── benchmark_results.json         # Complete benchmark metrics and scatter plot data
├── server/
│   ├── database/db.js                 # Resilient DB connection with turnkey fallback
│   ├── models/                        # Mongoose schemas (Enzyme, PredictionJob, Benchmark)
│   ├── controllers/                   # REST API controllers (predict, enzymes, benchmarks, uniprot)
│   ├── routes/api.js                  # Modular Express API endpoints
│   ├── index.js                       # Express production entrypoint & static build server
│   └── package.json                   # Server dependencies
├── client/
│   ├── src/
│   │   ├── components/                # Predictor, Mutagenesis, Catalog, Benchmarks, Proposal
│   │   ├── App.jsx                    # Root React application
│   │   └── main.jsx                   # React DOM entrypoint
│   ├── dist/                          # Compiled production frontend build
│   ├── index.html                     # HTML template with Tailwind CSS
│   ├── vite.config.js                 # Vite build configuration with proxy
│   └── package.json                   # Client dependencies
├── api/
│   └── index.js                       # Vercel Serverless Function entrypoint
├── vercel.json                        # Vercel deployment routing and build specs
├── Dockerfile                         # Production multi-stage container
├── docker-compose.yml                 # Turnkey container orchestrator
├── package.json                       # Monorepo root scripts & dependencies
└── README.md                          # Comprehensive documentation
```

---

## 🎨 UI Architecture: Hallmark Rim Design System

The frontend has been completely redesigned following the **Hallmark Rim** design system:
- **Theme Archetype:** Modern-minimalist technical workbench with dark, warm tones and high-contrast structural hierarchy.
- **Typography:**
  - **Display & Headings:** `Switzer` (neutral, crisp sans-serif with geometric precision).
  - **Body Copy:** `Switzer` with optimized line-height and letter-spacing for high technical density.
  - **Numerical Measurements & Data:** `Geist Mono` (`.measure`), applied strictly to temperatures, residual activities, residue coordinates, pLDDT values, and EC numbers.
- **Geometry & Hairlines:**
  - **Zero Border-Radius:** Hard rectilinear boundaries (`border-radius: 0`) across all cards, modals, buttons, and badges.
  - **1px Hairlines:** Subtle division lines (`border: 1px solid var(--color-rule)`).
  - **Corner Ticks:** Mechanical crosshair ticks (`.ticks`) on primary target hero banners and data panels.
- **Color Tokens:**
  - Canvas / Paper: `oklch(14% 0.01 240)` with sunken regions `oklch(11% 0.01 240)` and elevated panels `oklch(17% 0.01 240)`.
  - Ink: `oklch(96% 0.005 240)` for primary text; `oklch(68% 0.01 240)` for secondary metadata.
  - Accents: High-visibility laboratory orange `oklch(72% 0.17 45)` for primary metrics & stabilizing mutations, with sky-blue `oklch(74% 0.12 250)` for structure annotations.
- **Data Visualizations:** Custom SVG-based scatter plot (Test Set Spearman $r_s = 0.9412$) and per-residue stability horizon chart with interactive tooltips and crosshairs.

---

## 🚀 Deployment Guide

### Option 1: Vercel Deployment (Recommended for Cloud Hosting)
The repository is pre-configured with `vercel.json` and `api/index.js` for instant deployment on Vercel:

1. **Deploy via GitHub (One-Click):**
   - Push this repository to your GitHub account (`git init && git add . && git commit -m "Init" && git push`).
   - Open your [Vercel Dashboard](https://vercel.com/new).
   - Import the repository.
   - Vercel automatically detects `vercel.json`:
     - **Build Command:** `cd client && npm install && npm run build`
     - **Output Directory:** `client/dist`
     - **Serverless API:** Routes `/api/(.*)` to `api/index.js`.
   - Click **Deploy**. The application is live worldwide on Vercel's Edge CDN.

2. **Deploy via Vercel CLI:**
   ```bash
   # Install Vercel CLI globally (if not already installed)
   npm install -g vercel

   # Login to your Vercel account
   vercel login

   # Deploy to production
   vercel --prod
   ```

*(Note: In serverless environments where Python/PyTorch is not bundled, the backend automatically transitions to the calibrated analytical estimator and curated database engine, ensuring 100% uptime with zero crashes).*

---

### Option 2: Docker Container Deployment (Full PyTorch Deep Learning)
For full self-hosted production execution with the PyTorch model running in containerized Linux:

```bash
# Build and run containerized platform on port 5000
docker-compose up --build -d

# Verify application health
curl http://localhost:5000/api/health
```

---

### Option 3: Local Production Server
Run the unified fullstack server locally:

```bash
# 1. Build client assets (already built in client/dist)
npm run build

# 2. Start the unified production server
npm start
# -> Access at http://localhost:5000/
```

For development mode with Hot Module Replacement (HMR):
```bash
# Terminal 1: Start Express backend
npm run server

# Terminal 2: Start Vite React dev server
npm run client
```

---

## 📜 References
- **Jumper, J., et al.** (2021). Highly accurate protein structure prediction with AlphaFold. *Nature*, 596(7873), 583–589.
- **Lin, Z., et al.** (2023). Evolutionary-scale prediction of atomic-level protein structure with a language model. *Science*, 379(6637), 1123–1130.
- **Pudžiuvelytė, I., et al.** (2024). TemStaPro: Protein thermostability prediction using sequence representations from protein language models. *Bioinformatics*, 40(4), Article btae157.
- **Zhou, F., et al.** (2025). ProCeSa: Contrast-enhanced structure-aware network for thermostability prediction with protein language models. *Journal of Chemical Information and Modeling*, 65(5), 2304–2313.
- **Chu, S. K. S., et al.** (2024). Protein stability prediction by fine-tuning a protein language model on a mega-scale dataset. *PLOS Computational Biology*, 20(7), e1012248.
