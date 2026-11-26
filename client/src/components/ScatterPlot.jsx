import React, { useState } from 'react';

export default function ScatterPlot({ yTrue, yPred, ids, title = "Predicted vs Experimental Tm (°C)" }) {
  if (!yTrue || !yPred || yTrue.length === 0) return null;

  const [hoveredPoint, setHoveredPoint] = useState(null);

  const minVal = 40;
  const maxVal = 105;
  const width = 480;
  const height = 320;
  const padding = 50;

  const scaleX = (val) => padding + ((val - minVal) / (maxVal - minVal)) * (width - padding * 2);
  const scaleY = (val) => (height - padding) - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2);

  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-[#E2E5F2]">
        <h4 className="text-sm font-extrabold text-[#261A66]">{title}</h4>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 font-semibold text-[#EF5F18]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF5F18]"></span>
            Primary Case Studies (P37957, P00782)
          </span>
          <span className="num-font text-[#261A66]/60">N = {yTrue.length}</span>
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 overflow-visible">
          {/* Subtle grid lines */}
          {[50, 65, 80, 95].map((tick) => (
            <g key={tick}>
              <line
                x1={scaleX(tick)}
                y1={padding}
                x2={scaleX(tick)}
                y2={height - padding}
                stroke="#E2E5F2"
                strokeDasharray="3,3"
              />
              <line
                x1={padding}
                y1={scaleY(tick)}
                x2={width - padding}
                y2={scaleY(tick)}
                stroke="#E2E5F2"
                strokeDasharray="3,3"
              />
              <text x={scaleX(tick)} y={height - padding + 18} fill="#261A66" opacity="0.6" fontSize="10" fontFamily="JetBrains Mono" textAnchor="middle">
                {tick}°
              </text>
              <text x={padding - 8} y={scaleY(tick) + 4} fill="#261A66" opacity="0.6" fontSize="10" fontFamily="JetBrains Mono" textAnchor="end">
                {tick}°
              </text>
            </g>
          ))}

          {/* 1:1 Identity Diagonal Line */}
          <line
            x1={scaleX(minVal)}
            y1={scaleY(minVal)}
            x2={scaleX(maxVal)}
            y2={scaleY(maxVal)}
            stroke="#261A66"
            strokeDasharray="4,4"
            strokeWidth="1.5"
            opacity="0.3"
          />

          {/* Data Points */}
          {yTrue.map((trueVal, i) => {
            const predVal = yPred[i];
            const x = scaleX(trueVal);
            const y = scaleY(predVal);
            const isTarget = ids && ['P37957', 'P00782'].includes(ids[i]);

            return (
              <g
                key={i}
                onMouseEnter={() => setHoveredPoint({ id: ids?.[i], exp: trueVal, pred: predVal, x, y })}
                onMouseLeave={() => setHoveredPoint(null)}
                className="cursor-pointer"
              >
                {isTarget ? (
                  <>
                    <circle cx={x} cy={y} r="8" fill="#EF5F18" opacity="0.25" className="animate-ping" />
                    <circle cx={x} cy={y} r="6" fill="#EF5F18" stroke="#FFFFFF" strokeWidth="2" />
                    <text x={x + 8} y={y - 6} fill="#EF5F18" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">
                      {ids[i]}
                    </text>
                  </>
                ) : (
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#261A66"
                    opacity="0.75"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    className="hover:scale-125 transition-transform"
                  />
                )}
              </g>
            );
          })}

          {/* Axis Labels */}
          <text x={width / 2} y={height - 8} fill="#261A66" fontSize="11" fontWeight="bold" textAnchor="middle">
            Experimental Tm (°C)
          </text>
          <text transform={`rotate(-90)`} x={-(height / 2)} y="14" fill="#261A66" fontSize="11" fontWeight="bold" textAnchor="middle">
            Predicted Tm (°C)
          </text>
        </svg>

        {/* Hover Tooltip Box */}
        {hoveredPoint && (
          <div
            className="absolute bg-[#261A66] text-white text-xs px-3 py-1.5 rounded-lg shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 font-mono"
            style={{ left: hoveredPoint.x, top: hoveredPoint.y }}
          >
            <div className="font-bold text-[#EF5F18]">{hoveredPoint.id || 'Enzyme'}</div>
            <div>Exp: {hoveredPoint.exp}°C | Pred: {hoveredPoint.pred}°C</div>
          </div>
        )}
      </div>
    </div>
  );
}
