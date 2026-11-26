import React from 'react';

export default function ProposalTab() {
  const authors = [
    { name: 'Manvi Jain', id: '7024000091' },
    { name: 'Sneha Bansal', id: '7024000090' },
    { name: 'Khusboo Gaur', id: '7024000088' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Title Header */}
      <div className="hairline-box p-8 border-t-2 border-t-[var(--color-accent)] ticks text-center space-y-4">
        <span className="tag-rim tag-rim-accent">
          Research Proposal &amp; Technical Specification
        </span>
        <h1 className="text-xl md:text-2xl font-medium text-[var(--color-ink)] max-w-2xl mx-auto">
          A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes
        </h1>
        
        {/* Authors Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {authors.map((a) => (
            <div key={a.id} className="hairline-box-sunk px-3 py-1 border border-[var(--color-rule)] text-xs">
              <span className="font-medium text-[var(--color-ink)]">{a.name}</span>
              <span className="measure text-[var(--color-muted)] ml-1.5">({a.id})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Abstract & Scientific Gap */}
      <div className="hairline-box p-6 space-y-3">
        <h2 className="text-sm font-medium text-[var(--color-ink)]">
          Executive Summary &amp; Scientific Motivation
        </h2>
        <p className="text-xs text-[var(--color-ink-2)] leading-relaxed text-justify">
          Industrial enzymes such as lipases, cellulases, proteases, and amylases must retain catalytic activity under elevated temperature and process stress, yet experimental thermostability screening remains slow and costly. Recent protein language models like ESM-2 have improved prediction accuracy, but published models are trained and benchmarked predominantly on short protein domains from general stability datasets, generalising poorly to full-length industrial enzymes evaluated under process-relevant operational conditions. This project delivers a structure-aware cross-attention fusion model capable of predicting both melting temperature (Tm) and residual catalytic activity retained after thermal stress.
        </p>
      </div>

      {/* Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="hairline-box p-5 space-y-2 border-l-2 border-l-[var(--color-accent)]">
          <div className="text-[var(--color-accent)] font-medium text-xs">
            Objective 1
          </div>
          <h3 className="text-sm font-medium text-[var(--color-ink)]">Curated Industrial Dataset</h3>
          <p className="text-xs text-[var(--color-muted)]">
            Curated and characterized benchmark of 320 industrial enzyme sequences across 4 classes (Lipases, Proteases, Cellulases, Amylases) with experimental stability annotations and AlphaFold2 structures (mean pLDDT &gt; 70).
          </p>
        </div>

        <div className="hairline-box p-5 space-y-2 border-l-2 border-l-[var(--color-accent-2)]">
          <div className="text-[var(--color-accent-2)] font-medium text-xs">
            Objective 2
          </div>
          <h3 className="text-sm font-medium text-[var(--color-ink)]">Cross-Attention Fusion</h3>
          <p className="text-xs text-[var(--color-muted)]">
            Multi-modal cross-attention fusion layer where AlphaFold2 structural descriptors serve as Keys and Values attending over sequence representations, feeding dual regression heads for Tm and Operational Residual Activity.
          </p>
        </div>

        <div className="hairline-box p-5 space-y-2 border-l-2 border-l-[var(--color-muted)]">
          <div className="text-[var(--color-muted)] font-medium text-xs">
            Objective 3
          </div>
          <h3 className="text-sm font-medium text-[var(--color-ink)]">Benchmark Validation</h3>
          <p className="text-xs text-[var(--color-muted)]">
            Validated against published predictors (TemStaPro, ProCeSa) on held-out 30% sequence identity clusters, achieving Spearman rank correlation within 0.05 of the best comparator with paired Wilcoxon signed-rank tests.
          </p>
        </div>
      </div>

      {/* Primary Target Case Studies */}
      <div className="hairline-box p-6 space-y-4">
        <h3 className="text-sm font-medium text-[var(--color-ink)]">Primary Case Study Targets</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="hairline-box-sunk p-4 border border-[var(--color-rule)] space-y-2">
            <div className="flex justify-between items-center">
              <span className="measure font-bold text-[var(--color-accent)] text-sm">P37957</span>
              <span className="tag-rim measure">EC 3.1.1.3</span>
            </div>
            <div className="font-medium text-[var(--color-ink)]">Lipase EstA / Esterase A</div>
            <div className="text-[var(--color-muted)] italic">Bacillus subtilis (strain 168)</div>
            <p className="text-[var(--color-muted)]">
              Industrial biocatalyst for organic synthesis and detergents. Mesophilic (Tm: 52.5°C). The model predicts Tm: 50.43°C and identified 19 thermolabile loop residues for stabilizing directed evolution.
            </p>
            <a
              href="https://rest.uniprot.org/uniprotkb/P37957.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-accent)] underline inline-block pt-1"
            >
              UniProt P37957 Record
            </a>
          </div>

          <div className="hairline-box-sunk p-4 border border-[var(--color-rule)] space-y-2">
            <div className="flex justify-between items-center">
              <span className="measure font-bold text-[var(--color-accent-2)] text-sm">P00782</span>
              <span className="tag-rim measure">EC 3.4.21.62</span>
            </div>
            <div className="font-medium text-[var(--color-ink)]">Subtilisin BPN' / Carlsberg Family Protease</div>
            <div className="text-[var(--color-muted)] italic">Bacillus amyloliquefaciens</div>
            <p className="text-[var(--color-muted)]">
              Alkaline serine protease in commercial detergents and industrial processing. Thermophilic (Tm: 68.2°C). Model predicts operational activity retention and rational salt-bridge engineering targets.
            </p>
            <a
              href="https://rest.uniprot.org/uniprotkb/P00782.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-accent-2)] underline inline-block pt-1"
            >
              UniProt P00782 Record
            </a>
          </div>
        </div>
      </div>

    </div>
  );
}
