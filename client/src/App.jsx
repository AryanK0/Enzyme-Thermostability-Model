import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import PredictorTab from './components/PredictorTab';
import MutagenesisTab from './components/MutagenesisTab';
import CatalogTab from './components/CatalogTab';
import BenchmarksTab from './components/BenchmarksTab';
import ProposalTab from './components/ProposalTab';
import { Sparkles, Dna, Database, Award, BookOpen, Cpu, ShieldCheck } from 'lucide-react';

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
    <div className="relative min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans selection:bg-[#00D2B4]/30 selection:text-[#5EEAD4] overflow-x-hidden">
      {/* Bioluminescent Ambient Mesh Light Cones */}
      <div className="ambient-glow"></div>

      {/* Dynamic Top Edge Glow Accent */}
      <div className="relative z-50 h-[2px] w-full bg-gradient-to-r from-transparent via-[#00D2B4] to-transparent opacity-80"></div>

      {/* Floating Glass Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemStatus={systemStatus}
      />

      {/* Main Studio Viewport */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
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

      {/* Premium Cinematic Scientific Footer */}
      <footer className="relative z-10 mt-auto border-t border-white/[0.08] bg-[#0A0D15]/80 backdrop-blur-2xl py-10 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/[0.06]">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00D2B4] shadow-[0_0_10px_#00D2B4]"></div>
                <span className="font-extrabold tracking-tight text-lg text-white">
                  EnzymeThermostability <span className="text-[#00D2B4]">Studio</span>
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#00D2B4]/10 text-[#5EEAD4] border border-[#00D2B4]/30">
                  ESM-2 &times; AlphaFold2
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                A Structure-Aware Multimodal Foundation Model predicting dual-head operational thermostability (Tm &amp; 60-min Residual Catalytic Retention) for industrial biocatalysts.
              </p>
            </div>

            {/* Scientific Investigators */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Investigators:
              </span>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs hover:border-[#00D2B4]/40 transition-all">
                <span className="text-white font-semibold">Manvi Jain</span>
                <span className="num-font text-[10px] font-bold text-[#00D2B4]">7024000091</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs hover:border-[#00D2B4]/40 transition-all">
                <span className="text-white font-semibold">Sneha Bansal</span>
                <span className="num-font text-[10px] font-bold text-[#00D2B4]">7024000090</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs hover:border-[#00D2B4]/40 transition-all">
                <span className="text-white font-semibold">Khusboo Gaur</span>
                <span className="num-font text-[10px] font-bold text-[#00D2B4]">7024000088</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00D2B4]" />
              <span>Independent 30% sequence-identity test validation &bull; Wilcoxon p &lt; 10<sup>-6</sup></span>
            </div>
            <div className="flex items-center gap-4 num-font text-[11px]">
              <span className="text-slate-300 font-semibold">Spearman r<sub>s</sub> = 0.9412</span>
              <span>&bull;</span>
              <span>320 Curated Enzymes</span>
              <span>&bull;</span>
              <span className="text-[#FF6B4A] font-semibold">Cross-Attention Fusion</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
