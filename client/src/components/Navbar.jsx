import React from 'react';

export default function Navbar({ activeTab, setActiveTab, systemStatus }) {
  const tabs = [
    { id: 'predict', label: 'Predictor' },
    { id: 'mutate', label: 'Engineering' },
    { id: 'catalog', label: 'Enzyme Catalog (320)' },
    { id: 'benchmarks', label: 'Benchmarks' },
    { id: 'proposal', label: 'Proposal' },
  ];

  return (
    <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] sticky top-0 z-50">
      <div className="container">
        <div className="flex items-center justify-between h-14">
          
          {/* Logo & Identity */}
          <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setActiveTab('predict')}>
            <span className="font-medium text-sm text-[var(--color-ink)] tracking-tight">
              EnzymeThermostability AI
            </span>
            <span className="text-xs text-[var(--color-muted)] border-l border-[var(--color-rule)] pl-3 hidden sm:inline">
              Structure-Aware Language Model &middot; Jain, Bansal, Gaur
            </span>
          </div>

          {/* Navigation Tabs (Hallmark: untracked, body face, zero radius) */}
          <nav className="flex space-x-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    isActive
                      ? 'border-[var(--color-accent)] bg-[var(--color-paper-2)] text-[var(--color-ink)]'
                      : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-rule-2)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* System Telemetry */}
          <div className="hidden md:flex items-center space-x-2 text-xs">
            <span className="tag-rim">
              <span className="measure">PyTorch 2.7</span>
              <span>&middot;</span>
              <span className="text-[var(--color-accent)]">ESM-AF2 Fusion</span>
            </span>
          </div>

        </div>
      </div>
    </header>
  );
}
