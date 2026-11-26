import React from 'react';

export default function ScatterPlot({ yTrue, yPred, ids, title = "Predicted vs Experimental Tm (°C)" }) {
  if (!yTrue || !yPred || yTrue.length === 0) return null;

  const minVal = 40;
  const maxVal = 105;
  const width = 460;
  const height = 300;
  const padding = 45;

  const scaleX = (val) => padding + ((val - minVal) / (maxVal - minVal)) * (width - padding * 2);
  const scaleY = (val) => (height - padding) - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2);

  return (
    <div className="hairline-box p-5 ticks">
      <div className="flex items-center justify-between mb-3 border-b border-[var(--color-rule)] pb-2">
        <h4 className="text-sm font-medium text-[var(--color-ink)]">{title}</h4>
        <span className="measure text-xs text-[var(--color-muted)]">N={yTrue.length} held-out enzymes</span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 overflow-visible">
        {/* Axes */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--color-rule)" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="var(--color-rule)" strokeWidth="1" />

        {/* 1:1 Identity Diagonal Line */}
        <line
          x1={scaleX(minVal)}
          y1={scaleY(minVal)}
          x2={scaleX(maxVal)}
          y2={scaleY(maxVal)}
          stroke="var(--color-rule-2)"
          strokeDasharray="4,4"
          strokeWidth="1.5"
        />

        {/* Axis Ticks */}
        {[50, 65, 80, 95].map((tick) => (
          <g key={tick}>
            <text x={scaleX(tick)} y={height - padding + 16} fill="var(--color-muted-2)" fontSize="10" fontFamily="var(--font-outlier)" textAnchor="middle">
              {tick}°C
            </text>
            <text x={padding - 8} y={scaleY(tick) + 3} fill="var(--color-muted-2)" fontSize="10" fontFamily="var(--font-outlier)" textAnchor="end">
              {tick}°C
            </text>
            <line x1={scaleX(tick)} y1={height - padding} x2={scaleX(tick)} y2={height - padding - 4} stroke="var(--color-rule)" />
            <line x1={padding} y1={scaleY(tick)} x2={padding + 4} y2={scaleY(tick)} stroke="var(--color-rule)" />
          </g>
        ))}

        {/* Data points (square / hairline dots adhering to Rim) */}
        {yTrue.map((trueVal, i) => {
          const predVal = yPred[i];
          const x = scaleX(trueVal);
          const y = scaleY(predVal);
          const isTarget = ids && ['P37957', 'P00782'].includes(ids[i]);

          return (
            <g key={i}>
              <rect
                x={x - (isTarget ? 4 : 2.5)}
                y={y - (isTarget ? 4 : 2.5)}
                width={isTarget ? 8 : 5}
                height={isTarget ? 8 : 5}
                fill={isTarget ? 'var(--color-accent)' : 'var(--color-accent-2)'}
                opacity={isTarget ? 1.0 : 0.75}
                className="cursor-pointer"
              >
                <title>{`${ids ? ids[i] : ''} | Exp: ${trueVal}°C | Pred: ${predVal}°C`}</title>
              </rect>
              {isTarget && (
                <text x={x + 7} y={y - 4} fill="var(--color-accent)" fontSize="9" fontFamily="var(--font-outlier)" fontWeight="bold">
                  {ids[i]}
                </text>
              )}
            </g>
          );
        })}

        {/* Axis labels */}
        <text x={width / 2} y={height - 6} fill="var(--color-muted)" fontSize="11" fontFamily="var(--font-body)" textAnchor="middle">
          Experimental Measured Tm (°C)
        </text>
        <text
          x={-height / 2}
          y="14"
          fill="var(--color-muted)"
          fontSize="11"
          fontFamily="var(--font-body)"
          textAnchor="middle"
          transform="rotate(-90)"
        >
          Predicted Operational Tm (°C)
        </text>
      </svg>
    </div>
  );
}
