import React from 'react';
import { Zap, Dna, Database, LineChart, FileText, Activity } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, systemStatus }) {
  const tabs = [
    { id: 'predict', label: 'Thermostability Predictor', icon: Zap },
    { id: 'mutate', label: 'In Silico Mutagenesis', icon: Dna },
    { id: 'catalog', label: '320 Enzymes Catalog', icon: Database },
    { id: 'benchmarks', label: 'Objective 3 Benchmarks', icon: LineChart },
    { id: 'proposal', label: 'Technical Proposal', icon: FileText }
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#261A66] text-white shadow-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setActiveTab('predict')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EF5F18] to-[#D84E09] flex items-center justify-center shadow-pill-orange text-white">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white">
                  Enzyme<span className="text-[#EF5F18]">AI</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EF5F18]/20 text-[#EF5F18] border border-[#EF5F18]/40">
                  ESM-2 + AF2
                </span>
              </div>
              <p className="text-[10px] text-white/60 font-medium hidden sm:block">
                Structure-Aware Operational Thermostability
              </p>
            </div>
          </div>

          {/* Navigation Pill Tabs */}
          <nav className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#EF5F18] text-white shadow-pill-orange'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-white/70'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* System Status Pill */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-white/90 font-medium">Model:</span>
            <span className="text-[#EF5F18] font-bold num-font">PyTorch Fusion</span>
          </div>

        </div>
      </div>
    </header>
  );
}
