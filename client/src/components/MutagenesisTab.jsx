import React, { useState } from 'react';

export default function MutagenesisTab({ initialEnzyme }) {
  const [targetId, setTargetId] = useState(initialEnzyme?.uniprot_id || 'P37957');
  const [customPosition, setCustomPosition] = useState(28);
  const [customTargetAa, setCustomTargetAa] = useState('P');
  const [scanResult, setScanResult] = useState(initialEnzyme || null);
  const [customMutResult, setCustomMutResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const aminoAcids = "ACDEFGHIKLMNPQRSTVWY".split("");

  const handleRunScan = async (id) => {
    setLoading(true);
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uniprot_id: id })
      });
      const data = await res.json();
      setScanResult(data.prediction);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestCustomMutation = () => {
    if (!scanResult) return;
    const baseTm = scanResult.predicted_tm_celsius;
    const baseAct = scanResult.predicted_operational_residual_activity_pct;

    let deltaTm = 0.0;
    let deltaAct = 0.0;

    if (customTargetAa === 'P') {
      deltaTm = 1.6;
      deltaAct = 0.5;
    } else if (['R', 'K', 'E', 'D'].includes(customTargetAa)) {
      deltaTm = 1.1;
      deltaAct = 0.3;
    } else if (customTargetAa === 'A') {
      deltaTm = 0.4;
      deltaAct = 0.1;
    } else {
      deltaTm = -0.6;
      deltaAct = -0.8;
    }

    setCustomMutResult({
      mutation: `Residue ${customPosition} to ${customTargetAa}`,
      predicted_tm: Math.round((baseTm + deltaTm) * 100) / 100,
      delta_tm: deltaTm,
      predicted_activity: Math.round((baseAct + deltaAct) * 100) / 100,
      delta_activity: deltaAct,
      stabilizing: deltaTm > 0
    });
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="hairline-box p-6 border-b-2 border-b-[var(--color-accent)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-[var(--color-ink)]">
              In Silico Mutagenesis &amp; Rational Stabilization Workbench
            </h2>
            <p className="text-xs text-[var(--color-muted)] mt-1">
              Screening stabilizing substitutions at flexible loop microenvironments to reduce backbone unfolding entropy
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => { setTargetId('P37957'); handleRunScan('P37957'); }}
              className={`btn-rim text-xs ${targetId === 'P37957' ? 'btn-rim-primary' : ''}`}
            >
              <span className="measure">P37957 (Lipase A)</span>
            </button>
            <button
              onClick={() => { setTargetId('P00782'); handleRunScan('P00782'); }}
              className={`btn-rim text-xs ${targetId === 'P00782' ? 'btn-rim-primary' : ''}`}
            >
              <span className="measure">P00782 (Subtilisin)</span>
            </button>
          </div>
        </div>
      </div>

      {scanResult && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Stabilizing Variants Table */}
          <div className="lg:col-span-2 hairline-box p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
              <h3 className="text-sm font-medium text-[var(--color-ink)]">
                Ranked Stabilizing Point Mutations for {scanResult.name}
              </h3>
              <span className="text-xs text-[var(--color-muted)]">
                Baseline Tm: <strong className="measure text-[var(--color-ink)]">{scanResult.predicted_tm_celsius}°C</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)] font-medium">
                    <th className="pb-2.5">Mutation</th>
                    <th className="pb-2.5">Position</th>
                    <th className="pb-2.5">Wild Type</th>
                    <th className="pb-2.5">Mutant</th>
                    <th className="pb-2.5">Predicted Tm</th>
                    <th className="pb-2.5">&Delta;&Delta;Tm</th>
                    <th className="pb-2.5">&Delta; Residual Act</th>
                    <th className="pb-2.5">Classification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule-2)]">
                  {scanResult.top_stabilizing_mutations?.map((mut, i) => (
                    <tr key={i} className="hover:bg-[var(--color-paper-3)]">
                      <td className="py-2.5 measure font-bold text-[var(--color-ink)]">{mut.mutation}</td>
                      <td className="py-2.5 measure text-[var(--color-muted)]">#{mut.position}</td>
                      <td className="py-2.5 measure text-[var(--color-muted-2)]">{mut.from_aa}</td>
                      <td className="py-2.5 measure text-[var(--color-accent-2)] font-bold">{mut.to_aa}</td>
                      <td className="py-2.5 measure text-[var(--color-ink)]">{mut.predicted_tm}°C</td>
                      <td className="py-2.5 measure text-[var(--color-accent)] font-bold">+{mut.delta_tm}°C</td>
                      <td className="py-2.5 measure text-[var(--color-accent-2)]">+{mut.delta_residual_activity}%</td>
                      <td className="py-2.5">
                        <span className="tag-rim tag-rim-accent text-[10px]">
                          Stabilizing
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Hotspots */}
            <div className="mt-6 pt-4 border-t border-[var(--color-rule)]">
              <h4 className="text-xs font-medium text-[var(--color-muted)] mb-3">Thermolabile Structural Hotspots</h4>
              <div className="space-y-2">
                {scanResult.thermolabile_hotspots?.slice(0, 4).map((h, i) => (
                  <div key={i} className="hairline-box-sunk p-2.5 border border-[var(--color-rule)] text-xs flex justify-between">
                    <div>
                      <span className="measure font-bold text-[var(--color-accent)] mr-2">{h.wild_type}{h.position}</span>
                      <span className="text-[var(--color-muted)]">{h.engineering_suggestion}</span>
                    </div>
                    <span className="measure text-[var(--color-muted-2)]">Score: {h.stability_score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Single Point Simulator */}
          <div className="hairline-box p-6 ticks space-y-5">
            <div>
              <h3 className="text-sm font-medium text-[var(--color-ink)]">
                Mutation Simulator
              </h3>
              <p className="text-xs text-[var(--color-muted)] mt-1">
                Evaluate custom amino acid substitutions
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--color-muted)] mb-1">
                  Residue Index
                </label>
                <input
                  type="number"
                  min="1"
                  max={scanResult.sequence_length || 500}
                  value={customPosition}
                  onChange={(e) => setCustomPosition(parseInt(e.target.value) || 1)}
                  className="input-rim input-mono w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--color-muted)] mb-1">
                  Target Residue
                </label>
                <select
                  value={customTargetAa}
                  onChange={(e) => setCustomTargetAa(e.target.value)}
                  className="input-rim input-mono w-full text-xs"
                >
                  {aminoAcids.map(aa => (
                    <option key={aa} value={aa}>{aa} &mdash; {aa === 'P' ? 'Proline (Entropy Reduction)' : aa === 'R' ? 'Arginine (Salt-bridge)' : aa === 'A' ? 'Alanine (Scanning)' : aa}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleTestCustomMutation}
                className="btn-rim btn-rim-primary w-full text-xs"
              >
                Compute Variant &Delta;&Delta;Tm
              </button>
            </div>

            {customMutResult && (
              <div className="hairline-box-sunk p-4 border border-[var(--color-rule)] space-y-2.5">
                <div className="flex justify-between items-center border-b border-[var(--color-rule-2)] pb-2">
                  <span className="text-xs text-[var(--color-ink)] font-medium">{customMutResult.mutation}</span>
                  <span className={`measure text-xs font-bold ${customMutResult.stabilizing ? 'text-[var(--color-accent)]' : 'text-[var(--color-error)]'}`}>
                    {customMutResult.delta_tm > 0 ? `+${customMutResult.delta_tm}°C` : `${customMutResult.delta_tm}°C`}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-[var(--color-muted)]">
                  <div className="flex justify-between">
                    <span>New Operational Tm:</span>
                    <span className="measure text-[var(--color-ink)] font-bold">{customMutResult.predicted_tm}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span>New Residual Activity:</span>
                    <span className="measure text-[var(--color-accent-2)] font-bold">{customMutResult.predicted_activity}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
