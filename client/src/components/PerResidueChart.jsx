import React, { useState } from 'react';

export default function PerResidueChart({ profile, sequence }) {
  if (!profile || profile.length === 0) return null;

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const displayLength = Math.min(profile.length, 100);
  const subset = profile.slice(0, displayLength);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-accent)] inline-block"></span>
            <span>Flexible / Unstable (&lt;0.25)</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-muted-2)] inline-block"></span>
            <span>Intermediate (0.25&ndash;0.65)</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 bg-[var(--color-accent-2)] inline-block"></span>
            <span>Rigid / Stable (&gt;0.65)</span>
          </span>
        </div>
        <div>
          {hoveredIndex !== null ? (
            <span className="measure text-[var(--color-accent)]">
              Residue #{hoveredIndex + 1} {sequence ? sequence[hoveredIndex] : ''} &rarr; Score: {subset[hoveredIndex]}
            </span>
          ) : (
            <span className="text-[var(--color-muted-2)]">Hover over bars to inspect residues</span>
          )}
        </div>
      </div>

      {/* SVG Bar Chart with Zero Radius and Hairlines */}
      <div className="hairline-box-sunk p-4 overflow-x-auto">
        <svg viewBox={`0 0 ${displayLength * 8 + 20} 110`} className="w-full h-32 overflow-visible">
          {/* Grid lines */}
          <line x1="10" y1="10" x2={displayLength * 8 + 10} y2="10" stroke="var(--color-rule-2)" strokeDasharray="2,2" />
          <line x1="10" y1="50" x2={displayLength * 8 + 10} y2="50" stroke="var(--color-rule-2)" strokeDasharray="2,2" />
          <line x1="10" y1="90" x2={displayLength * 8 + 10} y2="90" stroke="var(--color-rule)" />

          {/* Residue Bars */}
          {subset.map((score, i) => {
            const barHeight = Math.max(3, score * 80);
            const y = 90 - barHeight;
            const x = 10 + i * 8;
            
            let color = 'var(--color-accent-2)';
            if (score < 0.25) color = 'var(--color-accent)';
            else if (score < 0.65) color = 'var(--color-muted)';
            
            const isHovered = hoveredIndex === i;

            return (
              <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                <rect
                  x={x}
                  y={y}
                  width="5.5"
                  height={barHeight}
                  fill={color}
                  opacity={isHovered ? 1.0 : 0.85}
                  className="cursor-pointer"
                />
                {(i + 1) % 10 === 0 && (
                  <text
                    x={x + 2}
                    y="104"
                    fill="var(--color-muted-2)"
                    fontSize="7"
                    fontFamily="var(--font-outlier)"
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
