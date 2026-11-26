import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import PredictorTab from './components/PredictorTab';
import MutagenesisTab from './components/MutagenesisTab';
import CatalogTab from './components/CatalogTab';
import BenchmarksTab from './components/BenchmarksTab';
import ProposalTab from './components/ProposalTab';
import { Sparkles, Dna, Database, Award, BookOpen } from 'lucide-react';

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
    <div className="min-h-screen bg-[#F5F6FC] text-[#261A66] flex flex-col font-sans selection:bg-[#EF5F18] selection:text-white">
      {/* Top Banner with Brand Gradient */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#261A66] via-[#EF5F18] to-[#261A66]"></div>

      {/* Modern High-Contrast Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemStatus={systemStatus}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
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

      {/* High-End Technical Footer */}
      <footer className="mt-auto border-t border-[#E2E5F2] bg-white py-8 text-[#261A66]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#E2E5F2]">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF5F18]"></span>
                <span className="font-extrabold tracking-tight text-lg text-[#261A66]">
                  EnzymeThermostability <span className="text-[#EF5F18]">AI</span>
                </span>
                <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F2F1FA] text-[#261A66] border border-[#261A66]/10">
                  v1.0.0
                </span>
              </div>
              <p className="text-xs text-[#261A66]/70 max-w-xl">
                A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes under high thermal and shear stress.
              </p>
            </div>

            {/* Author Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-[#261A66]/60 uppercase tracking-wider">
                Investigators:
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F6FC] border border-[#E2E5F2] text-xs font-medium">
                <span className="text-[#261A66] font-bold">Manvi Jain</span>
                <span className="num-font text-[11px] font-semibold text-[#EF5F18]">7024000091</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F6FC] border border-[#E2E5F2] text-xs font-medium">
                <span className="text-[#261A66] font-bold">Sneha Bansal</span>
                <span className="num-font text-[11px] font-semibold text-[#EF5F18]">7024000090</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F6FC] border border-[#E2E5F2] text-xs font-medium">
                <span className="text-[#261A66] font-bold">Khusboo Gaur</span>
                <span className="num-font text-[11px] font-semibold text-[#EF5F18]">7024000088</span>
              </div>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between text-xs text-[#261A66]/60 gap-3">
            <div>
              &copy; 2026 Operational Enzyme Thermostability AI &bull; ESM-2 + AlphaFold2 Cross-Attention Fusion
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-[#261A66]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Held-out Spearman r<sub className="text-[9px]">s</sub> = 0.9412
              </span>
              <span>&bull;</span>
              <span>320 Curated Biocatalysts</span>
              <span>&bull;</span>
              <span className="text-[#EF5F18] font-semibold">Dual Regression Head</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
