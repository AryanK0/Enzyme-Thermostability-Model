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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs bg-[#F5F6FC] p-3 rounded-xl border border-[#E2E5F2] gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-[#EF5F18]">
            <span className="w-3 h-3 rounded-sm bg-[#EF5F18]"></span>
            <span>Thermolabile Hotspot (&lt; 0.45)</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#261A66]/60">
            <span className="w-3 h-3 rounded-sm bg-[#261A66]/30"></span>
            <span>Intermediate (0.45 – 0.65)</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#261A66]">
            <span className="w-3 h-3 rounded-sm bg-[#261A66]"></span>
            <span>Rigid / Stable Core (&gt; 0.65)</span>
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
                <span className="num-font font-bold text-[#261A66] bg-white px-2.5 py-1 rounded-md shadow-sm border border-[#E2E5F2]">
                  Residue #{hoveredIndex + 1} <span className="text-[#EF5F18]">{res}</span> &bull; Stability: <span className={score < 0.45 ? 'text-[#EF5F18]' : 'text-[#261A66]'}>{score}</span>
                  {plddt && <span className="text-[#261A66]/60 ml-2">pLDDT: {plddt}</span>}
                </span>
              );
            })()
          ) : (
            <span className="text-[#261A66]/50 italic">Hover over any bar to inspect residue parameters</span>
          )}
        </div>
      </div>

      {/* SVG Horizon Bar Graph */}
      <div className="bg-[#F5F6FC] rounded-2xl p-4 overflow-x-auto border border-[#E2E5F2]">
        <svg viewBox={`0 0 ${displayLength * 9 + 30} 125`} className="w-full h-36 overflow-visible">
          {/* Reference baseline guidelines */}
          <line x1="15" y1="20" x2={displayLength * 9 + 15} y2="20" stroke="#E2E5F2" strokeDasharray="3,3" />
          <text x="5" y="23" fill="#261A66" opacity="0.4" fontSize="8" fontFamily="JetBrains Mono">1.0</text>
          
          <line x1="15" y1="58" x2={displayLength * 9 + 15} y2="58" stroke="#EF5F18" strokeDasharray="3,3" opacity="0.4" />
          <text x="5" y="61" fill="#EF5F18" opacity="0.8" fontSize="8" fontFamily="JetBrains Mono">0.45</text>

          <line x1="15" y1="95" x2={displayLength * 9 + 15} y2="95" stroke="#261A66" strokeWidth="1.5" opacity="0.3" />

          {/* Bars */}
          {subset.map((item, i) => {
            const score = typeof item === 'object' ? item.stability_score : item;
            const barHeight = Math.max(4, score * 75);
            const y = 95 - barHeight;
            const x = 15 + i * 9;

            let fillColor = '#261A66';
            if (score < 0.45) fillColor = '#EF5F18';
            else if (score < 0.65) fillColor = '#7B74A8';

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
                  width="6.5"
                  height={barHeight}
                  rx="2"
                  fill={fillColor}
                  opacity={isHovered ? 1.0 : 0.85}
                  stroke={isHovered ? '#261A66' : 'none'}
                  strokeWidth="1"
                />
                {(i + 1) % 10 === 0 && (
                  <text
                    x={x + 3}
                    y="112"
                    fill="#261A66"
                    opacity="0.6"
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
