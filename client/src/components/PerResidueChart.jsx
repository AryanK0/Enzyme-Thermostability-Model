import React, { useState } from 'react';

export default function PerResidueChart({ data, profile, sequence }) {
  const rawList = data || profile;
  if (!rawList || rawList.length === 0) return null;

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const displayLength = Math.min(rawList.length, 120);
  const subset = rawList.slice(0, displayLength);

  return (
    <div className="space-y-4">
      {/* Dynamic Inspector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs bg-[#090C14] p-3.5 rounded-2xl border border-white/[0.08] gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-[#FFA07A]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B4A] shadow-[0_0_8px_#FF6B4A]"></span>
            <span>Thermolabile Hotspot (&lt; 0.45)</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#7DD3FC]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"></span>
            <span>Intermediate (0.45 – 0.65)</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#5EEAD4]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00D2B4] shadow-[0_0_8px_#00D2B4]"></span>
            <span>Stable Core (&gt; 0.65)</span>
          </span>
        </div>

        <div>
          {hoveredIndex !== null ? (
            (() => {
              const item = subset[hoveredIndex];
              const score = typeof item === 'object' ? item.stability_score : item;
              const res = typeof item === 'object' ? item.res : (sequence ? sequence[hoveredIndex] : '');
              const plddt = typeof item === 'object' ? item.plddt : null;
              return (
                <span className="num-font font-bold text-white bg-white/[0.06] px-3 py-1.5 rounded-xl border border-white/[0.1] shadow-sm">
                  Residue #{hoveredIndex + 1} <span className="text-[#00D2B4]">{res}</span> &bull; Score: <span className={score < 0.45 ? 'text-[#FF6B4A]' : 'text-[#5EEAD4]'}>{score}</span>
                  {plddt && <span className="text-slate-400 ml-2">pLDDT: {plddt}</span>}
                </span>
              );
            })()
          ) : (
            <span className="text-slate-400 italic">Hover over any bar to inspect residue coordinates</span>
          )}
        </div>
      </div>

      {/* SVG Horizon Bar Graph */}
      <div className="bg-[#090C14] rounded-2xl p-4 overflow-x-auto border border-white/[0.08]">
        <svg viewBox={`0 0 ${displayLength * 9 + 30} 125`} className="w-full h-36 overflow-visible">
          <defs>
            <linearGradient id="flameBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFA07A" />
              <stop offset="100%" stopColor="#FF6B4A" />
            </linearGradient>
            <linearGradient id="auroraBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#00D2B4" />
            </linearGradient>
            <linearGradient id="electricBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          {/* Reference baseline guidelines */}
          <line x1="15" y1="20" x2={displayLength * 9 + 15} y2="20" stroke="rgba(255,255,255,0.08)" strokeDasharray="3,3" />
          <text x="5" y="23" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">1.0</text>
          
          <line x1="15" y1="58" x2={displayLength * 9 + 15} y2="58" stroke="rgba(255,107,74,0.3)" strokeDasharray="3,3" />
          <text x="5" y="61" fill="#FF6B4A" opacity="0.8" fontSize="8" fontFamily="JetBrains Mono">0.45</text>

          <line x1="15" y1="95" x2={displayLength * 9 + 15} y2="95" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />

          {/* Bars */}
          {subset.map((item, i) => {
            const score = typeof item === 'object' ? item.stability_score : item;
            const barHeight = Math.max(4, score * 75);
            const y = 95 - barHeight;
            const x = 15 + i * 9;

            let barFill = "url(#auroraBar)";
            if (score < 0.45) barFill = "url(#flameBar)";
            else if (score < 0.65) barFill = "url(#electricBar)";

            const isHovered = hoveredIndex === i;

            return (
              <g
                key={i}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer transition-opacity"
              >
                <rect
                  x={x}
                  y={y}
                  width="6"
                  height={barHeight}
                  rx="2"
                  fill={barFill}
                  opacity={isHovered ? 1.0 : 0.8}
                  className="hover:scale-y-105 transition-all origin-bottom"
                />
                {(i + 1) % 10 === 0 && (
                  <text
                    x={x + 3}
                    y="112"
                    fill="#64748B"
                    fontSize="8"
                    fontFamily="JetBrains Mono"
                    textAnchor="middle"
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
