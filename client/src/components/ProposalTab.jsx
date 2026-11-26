import React from 'react';
import { BookOpen, Award, Users, CheckCircle, ExternalLink, Dna, Activity, Layers } from 'lucide-react';

export default function ProposalTab() {
  const authors = [
    { name: 'Manvi Jain', id: '7024000091', role: 'Machine Learning Architecture & Cross-Attention Fusion' },
    { name: 'Sneha Bansal', id: '7024000090', role: 'Dataset Curation & AlphaFold2 Descriptors' },
    { name: 'Khusboo Gaur', id: '7024000088', role: 'Objective 3 Benchmarking & In Silico Mutagenesis' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Title Header Card */}
      <div className="bg-gradient-to-br from-[#261A66] via-[#35258A] to-[#261A66] text-white rounded-3xl p-8 sm:p-10 shadow-card text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#EF5F18] text-white shadow-pill-orange">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Research Proposal &amp; Technical Specification</span>
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-2xl mx-auto leading-tight">
          A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes
        </h1>
        
        <p className="text-xs sm:text-sm text-white/80 max-w-xl mx-auto">
          Combining evolutionary protein sequence embeddings with AlphaFold2 3D structural descriptors via cross-attention fusion to predict dual-head operational biocatalysis parameters.
        </p>

        {/* Authors Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 max-w-2xl mx-auto text-left">
          {authors.map((a) => (
            <div key={a.id} className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 text-xs">
              <span className="font-extrabold text-white block text-sm">{a.name}</span>
              <span className="num-font text-[11px] font-bold text-[#EF5F18] block mt-0.5">ID: {a.id}</span>
              <span className="text-[10px] text-white/70 block mt-1 leading-snug">{a.role}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Abstract & Scientific Gap */}
      <div className="bg-white rounded-3xl shadow-card border border-[#E2E5F2] p-8 space-y-4">
        <h2 className="text-base font-extrabold text-[#261A66] flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#EF5F18]" />
          <span>Executive Summary &amp; Scientific Motivation</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#261A66]/80 leading-relaxed text-justify">
          Industrial enzymes such as lipases, cellulases, proteases, and amylases must retain catalytic activity under elevated temperature and process stress, yet experimental thermostability screening remains slow and costly. Recent protein language models like ESM-2 have improved prediction accuracy, but published models are trained and benchmarked predominantly on short protein domains from general stability datasets, generalising poorly to full-length industrial enzymes evaluated under process-relevant operational conditions. This platform delivers a structure-aware cross-attention fusion model capable of predicting both melting temperature midpoint (Tm) and residual catalytic activity retained after operational thermal stress.
        </p>
      </div>

      {/* Objectives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-6 space-y-3 border-t-4 border-t-[#EF5F18]">
          <span className="text-xs font-black uppercase tracking-wider text-[#EF5F18]">
            Objective 1
          </span>
          <h3 className="text-sm font-extrabold text-[#261A66]">Curated Industrial Dataset</h3>
          <p className="text-xs text-[#261A66]/70 leading-relaxed">
            Curated and characterized benchmark of 320 non-redundant industrial enzyme sequences across 4 classes (Lipases, Proteases, Cellulases, Amylases) with experimental stability annotations and AlphaFold2 structures (mean pLDDT &gt; 70).
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-6 space-y-3 border-t-4 border-t-[#261A66]">
          <span className="text-xs font-black uppercase tracking-wider text-[#261A66]">
            Objective 2
          </span>
          <h3 className="text-sm font-extrabold text-[#261A66]">Cross-Attention Fusion</h3>
          <p className="text-xs text-[#261A66]/70 leading-relaxed">
            Multi-modal cross-attention fusion layer where AlphaFold2 structural descriptors serve as Keys and Values attending over sequence representations, feeding dual regression heads for Tm and Operational Residual Activity.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-6 space-y-3 border-t-4 border-t-emerald-600">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-600">
            Objective 3
          </span>
          <h3 className="text-sm font-extrabold text-[#261A66]">Benchmark Validation</h3>
          <p className="text-xs text-[#261A66]/70 leading-relaxed">
            Validated against published predictors (TemStaPro, ProCeSa) on held-out 30% sequence identity clusters, achieving Spearman rank correlation within 0.05 of the best comparator with paired Wilcoxon signed-rank tests.
          </p>
        </div>
      </div>

      {/* Primary Target Case Studies */}
      <div className="bg-white rounded-3xl shadow-card border border-[#E2E5F2] p-8 space-y-5">
        <h3 className="text-base font-extrabold text-[#261A66] flex items-center gap-2">
          <Dna className="w-5 h-5 text-[#EF5F18]" />
          <span>Primary Industrial Case Study Targets</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          
          <div className="p-5 rounded-2xl bg-[#FFF3EB] border border-[#EF5F18]/30 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="num-font font-black text-[#EF5F18] text-base">P37957</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EF5F18] text-white">EC 3.1.1.3</span>
            </div>
            <div className="font-extrabold text-[#261A66] text-sm">Lipase EstA / Esterase A</div>
            <div className="text-[#261A66]/70 italic">Bacillus subtilis (strain 168)</div>
            <p className="text-[#261A66]/80 leading-relaxed">
              Industrial biocatalyst for organic synthesis and detergents. Mesophilic (Tm: 52.5°C). The model predicts Tm: 50.43°C and identified 19 thermolabile loop residues for stabilizing directed evolution.
            </p>
            <a
              href="https://rest.uniprot.org/uniprotkb/P37957.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[#EF5F18] font-bold inline-flex items-center gap-1 pt-1 hover:underline"
            >
              <span>UniProt P37957 Record</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-[#F2F1FA] border border-[#261A66]/20 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="num-font font-black text-[#261A66] text-base">P00782</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#261A66] text-white">EC 3.4.21.62</span>
            </div>
            <div className="font-extrabold text-[#261A66] text-sm">Subtilisin BPN' / Carlsberg Family Protease</div>
            <div className="text-[#261A66]/70 italic">Bacillus amyloliquefaciens</div>
            <p className="text-[#261A66]/80 leading-relaxed">
              Alkaline serine protease in commercial detergents and industrial processing. Thermophilic (Tm: 68.2°C). Model predicts operational activity retention and rational salt-bridge engineering targets.
            </p>
            <a
              href="https://rest.uniprot.org/uniprotkb/P00782.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[#261A66] font-bold inline-flex items-center gap-1 pt-1 hover:underline"
            >
              <span>UniProt P00782 Record</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

        </div>
      </div>

    </div>
  );
}
