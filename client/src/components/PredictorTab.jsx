import React, { useState } from 'react';
import PerResidueChart from './PerResidueChart';

export default function PredictorTab({ onSelectForEngineering }) {
  const [inputType, setInputType] = useState('uniprot');
  const [uniprotId, setUniprotId] = useState('P37957');
  const [rawSequence, setRawSequence] = useState('');
  const [proteinName, setProteinName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handlePredict = async (targetId = null) => {
    const idToUse = targetId || (inputType === 'uniprot' ? uniprotId : null);
    setLoading(true);
    setError(null);

    try {
      const payload = idToUse
        ? { uniprot_id: idToUse }
        : { sequence: rawSequence, protein_name: proteinName || 'Custom Enzyme' };

      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Prediction failed');

      setResult(data.prediction);
      if (idToUse) {
        setUniprotId(idToUse);
        setInputType('uniprot');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      
      {/* Target Enzyme Telemetry Bar */}
      <div className="hairline-box p-4 border border-[var(--color-rule)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[var(--color-muted)]">
              Primary Case Study Targets
            </div>
            <div className="text-sm text-[var(--color-ink)] mt-0.5">
              Select an industrial benchmark enzyme to run dual-head operational inference:
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handlePredict('P37957')}
              disabled={loading}
              className="btn-rim text-xs"
            >
              <span className="measure font-bold text-[var(--color-accent)]">P37957</span>
              <span className="text-[var(--color-muted)]">B. subtilis Lipase A</span>
            </button>

            <button
              onClick={() => handlePredict('P00782')}
              disabled={loading}
              className="btn-rim text-xs"
            >
              <span className="measure font-bold text-[var(--color-accent-2)]">P00782</span>
              <span className="text-[var(--color-muted)]">Subtilisin BPN'</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Input Form */}
      <div className="hairline-box p-6 ticks">
        <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-4 mb-6">
          <div>
            <h2 className="text-lg font-medium text-[var(--color-ink)]">
              Operational Thermostability Predictor
            </h2>
            <p className="text-xs text-[var(--color-muted)] mt-1">
              Cross-attention fusion of sequence token representations with AlphaFold2 spatial descriptors
            </p>
          </div>

          <div className="flex border border-[var(--color-rule)]">
            <button
              onClick={() => setInputType('uniprot')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                inputType === 'uniprot'
                  ? 'bg-[var(--color-paper-3)] text-[var(--color-ink)] border-b-2 border-b-[var(--color-accent)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              UniProt ID
            </button>
            <button
              onClick={() => setInputType('sequence')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors border-l border-[var(--color-rule)] ${
                inputType === 'sequence'
                  ? 'bg-[var(--color-paper-3)] text-[var(--color-ink)] border-b-2 border-b-[var(--color-accent)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              FASTA Sequence
            </button>
          </div>
        </div>

        {inputType === 'uniprot' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)] mb-1.5">
                UniProt Accession
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={uniprotId}
                  onChange={(e) => setUniprotId(e.target.value.toUpperCase())}
                  placeholder="P37957 or P00782"
                  className="input-rim input-mono flex-1 text-sm uppercase"
                />
                <button
                  onClick={() => handlePredict()}
                  disabled={loading || !uniprotId.trim()}
                  className="btn-rim btn-rim-primary"
                >
                  {loading ? 'Evaluating Structure & Attention...' : 'Compute Thermostability'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--color-muted)] mb-1">
                  Enzyme Identifier
                </label>
                <input
                  type="text"
                  value={proteinName}
                  onChange={(e) => setProteinName(e.target.value)}
                  placeholder="Engineered Lipase Variant"
                  className="input-rim w-full text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)] mb-1">
                Amino Acid Sequence (IUPAC)
              </label>
              <textarea
                rows={3}
                value={rawSequence}
                onChange={(e) => setRawSequence(e.target.value.toUpperCase())}
                placeholder="MKLKNFVSVLMSALLLTGSASFAEHNPVVMVHGIGGASFNFAGIKSYLVSQGWSRDKLYAVDFWDKT..."
                className="input-rim input-mono w-full text-xs"
              />
            </div>
            <button
              onClick={() => handlePredict()}
              disabled={loading || !rawSequence.trim()}
              className="btn-rim btn-rim-primary"
            >
              {loading ? 'Computing Multi-Task Prediction...' : 'Compute Thermostability'}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 hairline-box-sunk border border-[var(--color-error)] text-xs text-[var(--color-error)]">
            {error}
          </div>
        )}
      </div>

      {/* Prediction Output Results */}
      {result && (
        <div className="space-y-8">
          
          {/* Header Metadata */}
          <div className="hairline-box p-5 border-l-2 border-l-[var(--color-accent)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-3">
                  <h3 className="text-base font-medium text-[var(--color-ink)]">{result.name}</h3>
                  <span className="tag-rim measure font-mono">{result.sequence_length} AA</span>
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">
                  Organism: <span className="text-[var(--color-ink-2)]">{result.organism}</span> &middot; EC: <span className="measure">{result.ec_number}</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span className="tag-rim tag-rim-accent">
                  {result.thermostability_category}
                </span>

                <button
                  onClick={() => onSelectForEngineering && onSelectForEngineering(result)}
                  className="btn-rim btn-rim-secondary text-xs"
                >
                  Engineer Point Mutations
                </button>
              </div>
            </div>
          </div>

          {/* Dual Multi-Task Prediction Figures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Melting Temperature (Tm) */}
            <div className="hairline-box p-6 ticks">
              <div className="text-xs font-medium text-[var(--color-muted)] mb-2">
                Melting Temperature (Tm)
              </div>
              <div className="flex items-baseline">
                <span className="measure-display">{result.predicted_tm_celsius}</span>
                <span className="measure-unit">°C</span>
              </div>
              <div className="mt-4 pt-4 border-t border-[var(--color-rule-2)] flex justify-between text-xs text-[var(--color-muted)]">
                <span>95% Confidence Interval:</span>
                <span className="measure text-[var(--color-ink)]">
                  [{result.tm_confidence_interval[0]}°C &mdash; {result.tm_confidence_interval[1]}°C]
                </span>
              </div>
            </div>

            {/* Operational Residual Activity */}
            <div className="hairline-box p-6 ticks">
              <div className="text-xs font-medium text-[var(--color-muted)] mb-2">
                Operational Residual Catalytic Activity (60 min @ 65°C)
              </div>
              <div className="flex items-baseline">
                <span className="measure-display text-[var(--color-accent-2)]">
                  {result.predicted_operational_residual_activity_pct}
                </span>
                <span className="measure-unit">%</span>
              </div>
              <div className="mt-4 pt-4 border-t border-[var(--color-rule-2)] flex justify-between text-xs text-[var(--color-muted)]">
                <span>Confidence Window:</span>
                <span className="measure text-[var(--color-ink)]">
                  [{result.residual_activity_confidence_interval[0]}% &mdash; {result.residual_activity_confidence_interval[1]}%]
                </span>
              </div>
            </div>

          </div>

          {/* Cross-Attention Saliency Map */}
          <div className="hairline-box p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-medium text-[var(--color-ink)]">
                  Cross-Attention Structural Saliency Profile
                </h4>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">
                  Normalized residue attention weights conditioning sequence positions on AlphaFold 3D spatial microenvironments
                </p>
              </div>
              <span className="tag-rim measure">
                {result.thermolabile_hotspots_count} Flexible Hotspots
              </span>
            </div>

            <PerResidueChart profile={result.per_residue_stability_profile} />
          </div>

          {/* In Silico Stabilizing Point Mutations */}
          {result.top_stabilizing_mutations && result.top_stabilizing_mutations.length > 0 && (
            <div className="hairline-box p-6">
              <div className="flex items-center justify-between mb-4 border-b border-[var(--color-rule)] pb-3">
                <h4 className="text-sm font-medium text-[var(--color-ink)]">
                  Top In Silico Stabilizing Mutations (&Delta;&Delta;Tm &gt; 0)
                </h4>
                <span className="text-xs text-[var(--color-muted)]">
                  Backbone entropy reduction &amp; salt-bridge screen
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.top_stabilizing_mutations.slice(0, 6).map((mut, i) => (
                  <div key={i} className="hairline-box-sunk p-3.5 border border-[var(--color-rule)]">
                    <div className="flex justify-between items-center mb-2">
                      <span className="measure font-bold text-sm text-[var(--color-ink)]">
                        {mut.mutation}
                      </span>
                      <span className="measure text-xs text-[var(--color-accent)] font-bold">
                        +{mut.delta_tm}°C
                      </span>
                    </div>
                    <div className="text-xs text-[var(--color-muted)] flex justify-between">
                      <span>Predicted Tm:</span>
                      <span className="measure text-[var(--color-ink-2)]">{mut.predicted_tm}°C</span>
                    </div>
                    <div className="text-xs text-[var(--color-muted)] flex justify-between mt-1">
                      <span>&Delta; Residual Act:</span>
                      <span className="measure text-[var(--color-accent-2)]">+{mut.delta_residual_activity}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
