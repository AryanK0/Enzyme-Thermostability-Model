import React from 'react';
import { Zap, Dna, Database, LineChart, FileText, Activity, Layers, Cpu } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, systemStatus }) {
  const tabs = [
    { id: 'predict', label: 'Inference Studio', icon: Zap },
    { id: 'mutate', label: 'In Silico Mutagenesis', icon: Dna },
    { id: 'catalog', label: '320 Enzymes Benchmark', icon: Database },
    { id: 'benchmarks', label: 'Objective 3 Parity', icon: LineChart },
    { id: 'proposal', label: 'Technical Proposal', icon: FileText }
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0C0F17]/80 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4 py-2">
          
          {/* Logo & Platform Branding */}
          <div
            className="flex items-center gap-3.5 cursor-pointer select-none group"
            onClick={() => setActiveTab('predict')}
          >
            <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00D2B4] via-[#06B6D4] to-[#3B82F6] flex items-center justify-center text-[#061118] shadow-[0_0_20px_rgba(0,210,180,0.4)] group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5 stroke-[2.5]" />
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white group-hover:text-[#5EEAD4] transition-colors">
                  EnzymeThermostability <span className="text-[#00D2B4]">Studio</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00D2B4]/10 text-[#5EEAD4] border border-[#00D2B4]/30">
                  AI v1.0
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
                Structure-Aware Operational Biocatalysis Telemetry
              </p>
            </div>
          </div>

          {/* Navigation Tab Pills */}
          <nav className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#00D2B4]/15 to-[#38BDF8]/15 border border-[#00D2B4]/40 text-[#5EEAD4] shadow-[0_0_15px_rgba(0,210,180,0.2)] font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#00D2B4]' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Live Hardware / Model Status Pill */}
          <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs">
            <div className="relative flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-[#00D2B4]"></span>
              <span className="w-3 h-3 rounded-full bg-[#00D2B4]/30 animate-ping absolute"></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium">Model:</span>
              <span className="text-[#00D2B4] font-bold num-font">PyTorch Fusion</span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
