import React from 'react';
import { BookOpen, Award, Users, CheckCircle2, ExternalLink, Dna, Activity, Layers, Sparkles } from 'lucide-react';

export default function ProposalTab() {
  const authors = [
    { name: 'Manvi Jain', id: '7024000091', role: 'Multimodal Transformer Architecture & Cross-Attention Fusion' },
    { name: 'Sneha Bansal', id: '7024000090', role: 'Dataset Curation & AlphaFold2 Descriptors Extraction' },
    { name: 'Khusboo Gaur', id: '7024000088', role: 'Objective 3 Benchmarking & In Silico Mutagenesis Screening' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Title Header Studio Card */}
      <div className="glass-card rounded-3xl p-8 sm:p-10 border border-white/[0.08] shadow-glass text-center space-y-5 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-[#00D2B4]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-[#FF6B4A]/10 rounded-full blur-3xl pointer-events-none"></div>

        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#00D2B4]/10 text-[#5EEAD4] border border-[#00D2B4]/30 shadow-[0_0_15px_rgba(0,210,180,0.15)]">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Research Proposal &amp; Technical Specification</span>
        </span>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto leading-tight text-white">
          A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes
        </h1>
        
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          Combining evolutionary protein sequence embeddings with AlphaFold2 3D structural descriptors via cross-attention fusion to predict dual-head operational biocatalysis parameters.
        </p>

        {/* Authors Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 max-w-2xl mx-auto text-left">
          {authors.map((a) => (
            <div key={a.id} className="bg-[#090C14] border border-white/[0.08] rounded-2xl p-4 text-xs hover:border-[#00D2B4]/40 transition-all">
              <span className="font-extrabold text-white block text-sm">{a.name}</span>
              <span className="num-font text-[11px] font-bold text-[#00D2B4] block mt-0.5">ID: {a.id}</span>
              <span className="text-[10px] text-slate-400 block mt-1 leading-snug">{a.role}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Abstract & Scientific Gap */}
      <div className="glass-card rounded-3xl p-8 border border-white/[0.08] space-y-4">
        <h2 className="text-base font-extrabold text-white flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-[#00D2B4]" />
          <span>Executive Summary &amp; Scientific Motivation</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed text-justify">
          Industrial enzymes such as lipases, cellulases, proteases, and amylases must retain catalytic activity under elevated temperature and process stress, yet experimental thermostability screening remains slow and costly. Recent protein language models like ESM-2 have improved prediction accuracy, but published models are trained and benchmarked predominantly on short protein domains from general stability datasets, generalising poorly to full-length industrial enzymes evaluated under process-relevant operational conditions. This platform delivers a structure-aware cross-attention fusion model capable of predicting both melting temperature midpoint (Tm) and residual catalytic activity retained after operational thermal stress.
        </p>
      </div>

      {/* Objectives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-3xl p-6 space-y-3 border-t-2 border-t-[#00D2B4] border-x border-b border-white/[0.08]">
          <span className="text-xs font-black uppercase tracking-wider text-[#00D2B4]">
            Objective 1
          </span>
          <h3 className="text-sm font-extrabold text-white">Curated Industrial Dataset</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Curated and characterized benchmark of 320 non-redundant industrial enzyme sequences across 4 classes (Lipases, Proteases, Cellulases, Amylases) with experimental stability annotations and AlphaFold2 structures (mean pLDDT &gt; 70).
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-3 border-t-2 border-t-[#38BDF8] border-x border-b border-white/[0.08]">
          <span className="text-xs font-black uppercase tracking-wider text-[#38BDF8]">
            Objective 2
          </span>
          <h3 className="text-sm font-extrabold text-white">Cross-Attention Fusion</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Multi-modal cross-attention fusion layer where AlphaFold2 structural descriptors serve as Keys and Values attending over sequence representations, feeding dual regression heads for Tm and Operational Residual Activity.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-3 border-t-2 border-t-[#FF6B4A] border-x border-b border-white/[0.08]">
          <span className="text-xs font-black uppercase tracking-wider text-[#FFA07A]">
            Objective 3
          </span>
          <h3 className="text-sm font-extrabold text-white">Benchmark Validation</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Validated against published predictors (TemStaPro, ProCeSa) on held-out 30% sequence identity clusters, achieving Spearman rank correlation within 0.05 of the best comparator with paired Wilcoxon signed-rank tests.
          </p>
        </div>
      </div>

      {/* Primary Target Case Studies */}
      <div className="glass-card rounded-3xl p-8 border border-white/[0.08] space-y-5">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2.5">
          <Dna className="w-5 h-5 text-[#00D2B4]" />
          <span>Primary Industrial Case Study Targets</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          
          <div className="p-6 rounded-2xl bg-[#090C14] border border-[#00D2B4]/30 space-y-3">
            <div className="flex justify-between items-center">
              <span className="num-font font-black text-[#00D2B4] text-base">P37957</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#00D2B4]/15 text-[#5EEAD4] border border-[#00D2B4]/30">EC 3.1.1.3</span>
            </div>
            <div className="font-extrabold text-white text-sm">Lipase EstA / Esterase A</div>
            <div className="text-slate-400 italic">Bacillus subtilis (strain 168)</div>
            <p className="text-slate-300 leading-relaxed">
              Industrial biocatalyst for organic synthesis and detergents. Mesophilic (Tm: 52.5°C). The model predicts Tm: 50.43°C and identified 19 thermolabile loop residues for stabilizing directed evolution.
            </p>
            <a
              href="https://rest.uniprot.org/uniprotkb/P37957.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[#00D2B4] font-bold inline-flex items-center gap-1.5 pt-1 hover:underline"
            >
              <span>UniProt P37957 Record</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-6 rounded-2xl bg-[#090C14] border border-[#FF6B4A]/30 space-y-3">
            <div className="flex justify-between items-center">
              <span className="num-font font-black text-[#FFA07A] text-base">P00782</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6B4A]/15 text-[#FFA07A] border border-[#FF6B4A]/30">EC 3.4.21.62</span>
            </div>
            <div className="font-extrabold text-white text-sm">Subtilisin BPN' / Carlsberg Family Protease</div>
            <div className="text-slate-400 italic">Bacillus amyloliquefaciens</div>
            <p className="text-slate-300 leading-relaxed">
              Alkaline serine protease in commercial detergents and industrial processing. Thermophilic (Tm: 68.2°C). Model predicts operational activity retention and rational salt-bridge engineering targets.
            </p>
            <a
              href="https://rest.uniprot.org/uniprotkb/P00782.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[#FFA07A] font-bold inline-flex items-center gap-1.5 pt-1 hover:underline"
            >
              <span>UniProt P00782 Record</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>
      </div>

    </div>
  );
}
