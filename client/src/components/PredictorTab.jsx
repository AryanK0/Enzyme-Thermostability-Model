import React, { useState } from 'react';
import PerResidueChart from './PerResidueChart';
import { Zap, Play, Search, AlertCircle, ArrowRight, Dna, Activity, ShieldCheck, Flame } from 'lucide-react';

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
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Hero Preset Bar */}
      <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#EF5F18]"></span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#261A66]">
                Primary Industrial Benchmark Targets
              </h3>
            </div>
            <p className="text-xs text-[#261A66]/70">
              Run instant dual-head operational inference on the experimental research proposal targets:
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => handlePredict('P37957')}
              disabled={loading}
              className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFF3EB] hover:bg-[#EF5F18] border border-[#EF5F18]/30 transition-all duration-200 text-xs cursor-pointer shadow-sm"
            >
              <span className="num-font font-bold text-[#EF5F18] group-hover:text-white">P37957</span>
              <span className="text-[#261A66] group-hover:text-white font-medium">B. subtilis Lipase A</span>
              <Play className="w-3.5 h-3.5 text-[#EF5F18] group-hover:text-white ml-0.5 fill-current" />
            </button>

            <button
              onClick={() => handlePredict('P00782')}
              disabled={loading}
              className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F2F1FA] hover:bg-[#261A66] border border-[#261A66]/20 transition-all duration-200 text-xs cursor-pointer shadow-sm"
            >
              <span className="num-font font-bold text-[#261A66] group-hover:text-white">P00782</span>
              <span className="text-[#261A66] group-hover:text-white font-medium">Subtilisin BPN'</span>
              <Play className="w-3.5 h-3.5 text-[#261A66] group-hover:text-white ml-0.5 fill-current" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Prediction Input Card */}
      <div className="bg-white rounded-3xl shadow-card border border-[#E2E5F2] overflow-hidden">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-[#261A66] via-[#35258A] to-[#261A66] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EF5F18]">
              <Zap className="w-4 h-4 fill-current" />
              <span>Deep Learning Inference Console</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight mt-1 text-white">
              Structure-Aware Thermostability &amp; Residual Activity Predictor
            </h2>
            <p className="text-xs text-white/75 mt-0.5">
              Fuses ESM-2 sequence representations with AlphaFold2 contact density, pLDDT &gt; 70, and SASA descriptors.
            </p>
          </div>

          {/* Input Method Switcher */}
          <div className="flex p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 self-start sm:self-auto">
            <button
              onClick={() => setInputType('uniprot')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                inputType === 'uniprot'
                  ? 'bg-[#EF5F18] text-white shadow-pill-orange'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              UniProt Accession
            </button>
            <button
              onClick={() => setInputType('sequence')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                inputType === 'sequence'
                  ? 'bg-[#EF5F18] text-white shadow-pill-orange'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              FASTA Sequence
            </button>
          </div>
        </div>

        {/* Input Form Body */}
        <div className="p-6 md:p-8 space-y-6">
          {inputType === 'uniprot' ? (
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#261A66]">
                UniProt Accession Identifier
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={uniprotId}
                  onChange={(e) => setUniprotId(e.target.value.toUpperCase().trim())}
                  placeholder="e.g. P37957, P00782, P00720, P04066..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F6FC] border-2 border-[#E2E5F2] focus:border-[#EF5F18] focus:bg-white text-base font-bold num-font text-[#261A66] outline-none transition-all"
                />
                <span className="absolute right-3.5 top-3.5 text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#E2E5F2] text-[#261A66]/70">
                  KB ID
                </span>
              </div>
              <p className="text-xs text-[#261A66]/60">
                The platform automatically queries the UniProt REST API, retrieves sequence and AlphaFold2 structures, extracts 3D geometric descriptors, and feeds them into the cross-attention fusion model.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#261A66] mb-1.5">
                    Enzyme Name / Identifier
                  </label>
                  <input
                    type="text"
                    value={proteinName}
                    onChange={(e) => setProteinName(e.target.value)}
                    placeholder="e.g. Engineered Thermophilic Lipase Variant"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FC] border-2 border-[#E2E5F2] focus:border-[#EF5F18] focus:bg-white text-sm font-medium text-[#261A66] outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#261A66] mb-1.5">
                    Length Counter
                  </label>
                  <div className="px-4 py-2.5 rounded-xl bg-[#F5F6FC] border-2 border-[#E2E5F2] text-sm num-font font-semibold text-[#261A66]">
                    {rawSequence.replace(/[^A-Za-z]/g, '').length} amino acids
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#261A66] mb-1.5">
                  Raw Amino Acid Sequence (FASTA or Single-Letter)
                </label>
                <textarea
                  rows={4}
                  value={rawSequence}
                  onChange={(e) => setRawSequence(e.target.value.toUpperCase())}
                  placeholder="Paste amino acid sequence here (e.g. MSRTQFV...)"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F6FC] border-2 border-[#E2E5F2] focus:border-[#EF5F18] focus:bg-white font-mono text-xs text-[#261A66] outline-none transition-all"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="text-xs text-[#261A66]/60">
              Cross-Attention multithreaded inference runtime: <span className="font-semibold text-[#261A66]">&lt; 8 seconds</span>
            </div>

            <button
              onClick={() => handlePredict()}
              disabled={loading}
              className="w-full sm:w-auto btn-orange-glow px-8 py-3.5 rounded-xl text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Running Multimodal Fusion Model...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Execute Dual-Head Prediction</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Target Summary Header */}
          <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E5F2]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-[#EF5F18] text-white num-font">
                    {result.uniprot_id || 'CUSTOM'}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#F2F1FA] text-[#261A66] num-font border border-[#261A66]/10">
                    EC: {result.ec_number}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {result.thermostability_category}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[#261A66] mt-1.5">
                  {result.name || 'Industrial Biocatalyst Target'}
                </h3>
                <p className="text-xs text-[#261A66]/70 italic">
                  Organism: {result.organism} &bull; Sequence Length: <span className="num-font font-semibold">{result.sequence_length}</span> aa
                </p>
              </div>

              <div className="text-right space-y-1">
                <div className="text-[11px] font-semibold text-[#261A66]/60">MODEL PROVENANCE:</div>
                <div className="text-xs font-bold text-[#261A66] bg-[#F5F6FC] px-3 py-1.5 rounded-lg border border-[#E2E5F2]">
                  {result.model_provenance || 'PyTorch Fusion (best_fusion_model.pt)'}
                </div>
              </div>
            </div>

            {/* Dual Regression Heads Big Metric Display */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              
              {/* Head 1: Tm Midpoint */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF3EB] to-white border-2 border-[#EF5F18]/40 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#EF5F18] flex items-center gap-1.5">
                    <Flame className="w-4 h-4" />
                    <span>Head 1: Melting Temperature</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#EF5F18]/15 text-[#EF5F18]">
                    Tm Midpoint
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl font-extrabold text-[#EF5F18] num-font tracking-tight">
                    {result.predicted_tm_celsius}
                  </span>
                  <span className="text-2xl font-bold text-[#EF5F18]/80">°C</span>
                </div>
                <div className="mt-3 text-xs text-[#261A66]/80 flex items-center justify-between border-t border-[#EF5F18]/20 pt-3">
                  <span>95% Confidence Interval:</span>
                  <span className="num-font font-bold text-[#261A66]">
                    [{result.tm_confidence_interval?.[0]}°C – {result.tm_confidence_interval?.[1]}°C]
                  </span>
                </div>
              </div>

              {/* Head 2: Operational Residual Activity */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#F2F1FA] to-white border-2 border-[#261A66]/30 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#261A66] flex items-center gap-1.5">
                    <Activity className="w-4 h-4" />
                    <span>Head 2: Operational Residual Activity</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#261A66]/10 text-[#261A66]">
                    60 min @ 65°C
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl font-extrabold text-[#261A66] num-font tracking-tight">
                    {result.predicted_operational_residual_activity_pct}
                  </span>
                  <span className="text-2xl font-bold text-[#261A66]/80">%</span>
                </div>
                <div className="mt-3 text-xs text-[#261A66]/80 flex items-center justify-between border-t border-[#261A66]/15 pt-3">
                  <span>Catalytic Rate Retention:</span>
                  <span className="num-font font-bold text-[#261A66]">
                    [{result.residual_activity_confidence_interval?.[0]}% – {result.residual_activity_confidence_interval?.[1]}%]
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Interactive Per-Residue Stability Profile */}
          <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="text-sm font-extrabold text-[#261A66] uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#EF5F18]" />
                  <span>Per-Residue Stability Horizon &amp; AlphaFold2 Features</span>
                </h4>
                <p className="text-xs text-[#261A66]/70">
                  Residues with stability scores &lt; 0.45 constitute thermolabile hotspots vulnerable to local unfolding.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1 text-[#EF5F18]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF5F18]"></span>
                  Thermolabile (&lt; 0.45)
                </span>
                <span className="flex items-center gap-1 text-[#261A66]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#261A66]"></span>
                  Stable Core
                </span>
              </div>
            </div>

            <PerResidueChart data={result.per_residue_stability_profile} />
          </div>

          {/* In Silico Stabilizing Point Mutations Recommendation */}
          <div className="bg-white rounded-2xl shadow-card border border-[#E2E5F2] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-extrabold text-[#261A66] uppercase tracking-wider flex items-center gap-2">
                  <Dna className="w-4 h-4 text-[#EF5F18]" />
                  <span>In Silico Mutagenesis Screen — Top Stabilizing Candidate Mutations</span>
                </h4>
                <p className="text-xs text-[#261A66]/70">
                  Predicted mutations engineered to decrease conformational entropy in flexible surface loops.
                </p>
              </div>

              <button
                onClick={() => onSelectForEngineering(result)}
                className="btn-orange-glow px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <span>Engineer in Mutagenesis Tab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.top_stabilizing_mutations?.map((mut, idx) => (
                <div
                  key={idx}
                  className="rounded-xl p-4 bg-gradient-to-br from-[#FFF3EB] to-white border border-[#EF5F18]/30 hover:border-[#EF5F18] transition-all space-y-2.5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="num-font text-lg font-black text-[#EF5F18]">
                      {mut.mutation}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EF5F18] text-white">
                      Rank #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-y border-[#EF5F18]/20 py-2">
                    <span className="text-[#261A66]/70">Predicted ΔΔTm:</span>
                    <span className="num-font font-bold text-[#EF5F18]">
                      +{mut.delta_tm} °C
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#261A66]/70">Mutant Tm:</span>
                    <span className="num-font font-bold text-[#261A66]">
                      {mut.predicted_mutant_tm} °C
                    </span>
                  </div>

                  <p className="text-[11px] text-[#261A66]/70 italic pt-1 border-t border-[#E2E5F2]">
                    Mechanism: {mut.mechanism}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
