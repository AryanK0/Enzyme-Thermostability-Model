import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import PredictorTab from './components/PredictorTab';
import MutagenesisTab from './components/MutagenesisTab';
import CatalogTab from './components/CatalogTab';
import BenchmarksTab from './components/BenchmarksTab';
import ProposalTab from './components/ProposalTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('predict');
  const [selectedEnzymeForEngineering, setSelectedEnzymeForEngineering] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setSystemStatus(data))
      .catch(err => console.warn('Backend status check:', err.message));
  }, []);

  const handleSelectForEngineering = (enzymeData) => {
    setSelectedEnzymeForEngineering(enzymeData);
    setActiveTab('mutate');
  };

  const handleCatalogPredict = (uniprotId) => {
    setActiveTab('predict');
  };

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] flex flex-col font-sans selection:bg-[var(--color-accent)] selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemStatus={systemStatus}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'predict' && (
          <PredictorTab onSelectForEngineering={handleSelectForEngineering} />
        )}
        {activeTab === 'mutate' && (
          <MutagenesisTab initialEnzyme={selectedEnzymeForEngineering} />
        )}
        {activeTab === 'catalog' && (
          <CatalogTab onSelectEnzyme={handleCatalogPredict} />
        )}
        {activeTab === 'benchmarks' && (
          <BenchmarksTab />
        )}
        {activeTab === 'proposal' && (
          <ProposalTab />
        )}
      </main>

      {/* Hallmark Rim Zero-Radius Hairline Footer */}
      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-sunken)] py-6 text-xs text-[var(--color-ink-muted)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-semibold text-[var(--color-ink)] tracking-tight">
              A Structure-Aware Protein Language Model for Predicting Operational Thermostability
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[var(--color-ink-muted)] font-mono text-[11px]">
              <span className="px-1.5 py-0.5 bg-[var(--color-paper-subtle)] border border-[var(--color-rule)]">Dual Regression Head</span>
              <span className="px-1.5 py-0.5 bg-[var(--color-paper-subtle)] border border-[var(--color-rule)]">AlphaFold2 pLDDT &gt; 70</span>
              <span className="px-1.5 py-0.5 bg-[var(--color-paper-subtle)] border border-[var(--color-rule)]">Cross-Attention Fusion</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">Investigators:</span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)] text-xs">
              <span>Manvi Jain</span>
              <span className="font-mono text-[10px] text-[var(--color-accent)]">7024000091</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)] text-xs">
              <span>Sneha Bansal</span>
              <span className="font-mono text-[10px] text-[var(--color-accent)]">7024000090</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)] text-xs">
              <span>Khusboo Gaur</span>
              <span className="font-mono text-[10px] text-[var(--color-accent)]">7024000088</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
