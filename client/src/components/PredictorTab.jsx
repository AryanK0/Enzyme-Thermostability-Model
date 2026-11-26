import React, { useState } from 'react';
import PerResidueChart from './PerResidueChart';
import { Zap, Play, Search, AlertCircle, ArrowRight, Dna, Activity, ShieldCheck, Flame, Sparkles, Layers, Cpu } from 'lucide-react';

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
        : { sequence: rawSequence, protein_name: proteinName || 'Custom Biocatalyst' };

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
      
      {/* Hero Benchmark Presets Header */}
      <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00D2B4] shadow-[0_0_8px_#00D2B4]"></span>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#00D2B4]">
                Research Benchmark Target Proteins
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Launch instant multimodal inference on the experimental target enzymes from the research proposal:
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handlePredict('P37957')}
              disabled={loading}
              className="group flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#151A28] hover:bg-[#1A2236] border border-white/[0.08] hover:border-[#00D2B4]/40 transition-all text-xs cursor-pointer shadow-sm"
            >
              <div className="text-left">
                <span className="num-font font-bold text-[#00D2B4] block group-hover:text-white transition-colors">
                  P37957
                </span>
                <span className="text-slate-400 text-[10px] block">B. subtilis Lipase A</span>
              </div>
              <div className="w-6 h-6 rounded-lg bg-[#00D2B4]/10 flex items-center justify-center text-[#00D2B4] group-hover:bg-[#00D2B4] group-hover:text-[#061118] transition-all">
                <Play className="w-3 h-3 fill-current ml-0.5" />
              </div>
            </button>

            <button
              onClick={() => handlePredict('P00782')}
              disabled={loading}
              className="group flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#151A28] hover:bg-[#1A2236] border border-white/[0.08] hover:border-[#FF6B4A]/40 transition-all text-xs cursor-pointer shadow-sm"
            >
              <div className="text-left">
                <span className="num-font font-bold text-[#FF6B4A] block group-hover:text-white transition-colors">
                  P00782
                </span>
                <span className="text-slate-400 text-[10px] block">Subtilisin BPN'</span>
              </div>
              <div className="w-6 h-6 rounded-lg bg-[#FF6B4A]/10 flex items-center justify-center text-[#FF6B4A] group-hover:bg-[#FF6B4A] group-hover:text-[#1A0803] transition-all">
                <Play className="w-3 h-3 fill-current ml-0.5" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Inference Console Card */}
      <div className="glass-card rounded-3xl overflow-hidden border border-white/[0.09] shadow-glass">
        {/* Card Header with Bioluminescent Gradient */}
        <div className="relative p-6 sm:p-8 bg-gradient-to-r from-[#121624] via-[#161D32] to-[#121624] border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#00D2B4]">
              <Sparkles className="w-4 h-4 text-[#00D2B4]" />
              <span>Multimodal Sequence-Structure Fusion Engine</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Operational Thermostability &amp; Residual Activity Predictor
            </h2>
            <p className="text-xs text-slate-400 max-w-xl">
              Cross-attends ESM-2 sequence token representations over AlphaFold2 contact density, pLDDT &gt; 70, and relative SASA geometric features.
            </p>
          </div>

          {/* Input Method Switcher */}
          <div className="flex p-1 rounded-2xl bg-[#090C14] border border-white/[0.08] self-start sm:self-auto">
            <button
              onClick={() => setInputType('uniprot')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                inputType === 'uniprot'
                  ? 'bg-gradient-to-r from-[#00D2B4] to-[#06B6D4] text-[#061118] shadow-[0_0_15px_rgba(0,210,180,0.3)] font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              UniProt Accession
            </button>
            <button
              onClick={() => setInputType('sequence')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                inputType === 'sequence'
                  ? 'bg-gradient-to-r from-[#00D2B4] to-[#06B6D4] text-[#061118] shadow-[0_0_15px_rgba(0,210,180,0.3)] font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              FASTA Sequence
            </button>
          </div>
        </div>

        {/* Input Form Area */}
        <div className="p-6 sm:p-8 space-y-6">
          {inputType === 'uniprot' ? (
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                UniProt Accession Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={uniprotId}
                  onChange={(e) => setUniprotId(e.target.value.toUpperCase().trim())}
                  placeholder="e.g. P37957, P00782, P00720, P04066..."
                  className="w-full px-5 py-3.5 rounded-2xl bg-[#090C14] border border-white/[0.1] focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] text-base font-bold num-font text-white outline-none transition-all placeholder:text-slate-600 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]"
                />
                <span className="absolute right-4 top-3.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/[0.06] text-slate-400">
                  KB Accession
                </span>
              </div>
              <p className="text-xs text-slate-400">
                The platform queries the UniProtKB REST API, parses sequence tokens, extracts 3D structural descriptors, and runs multi-task forward inference.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Target Enzyme Name
                  </label>
                  <input
                    type="text"
                    value={proteinName}
                    onChange={(e) => setProteinName(e.target.value)}
                    placeholder="e.g. Recombinant Thermophilic Lipase Variant"
                    className="w-full px-4 py-3 rounded-2xl bg-[#090C14] border border-white/[0.1] focus:border-[#00D2B4] text-sm font-medium text-white outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Sequence Length
                  </label>
                  <div className="px-4 py-3 rounded-2xl bg-[#090C14] border border-white/[0.1] text-sm num-font font-semibold text-[#00D2B4]">
                    {rawSequence.replace(/[^A-Za-z]/g, '').length} amino acids
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Raw Amino Acid Sequence (FASTA or Canonical String)
                </label>
                <textarea
                  rows={4}
                  value={rawSequence}
                  onChange={(e) => setRawSequence(e.target.value.toUpperCase())}
                  placeholder="Paste amino acid sequence (e.g. MSRTQFV...)"
                  className="w-full px-4 py-3 rounded-2xl bg-[#090C14] border border-white/[0.1] focus:border-[#00D2B4] font-mono text-xs text-white outline-none transition-all"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Button & Runtime Telemetry */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-white/[0.06]">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Cpu className="w-4 h-4 text-[#00D2B4]" />
              <span>Multi-head inference latency: <strong className="text-white num-font">&lt; 7.5s</strong></span>
            </div>

            <button
              onClick={() => handlePredict()}
              disabled={loading}
              className="w-full sm:w-auto btn-aurora px-8 py-3.5 rounded-2xl text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#061118] border-t-transparent rounded-full animate-spin"></div>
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

      {/* Results Viewport */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Target Summary Header Card */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/[0.08]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-white/[0.07]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-xl text-xs font-black bg-[#00D2B4]/20 text-[#5EEAD4] border border-[#00D2B4]/40 num-font shadow-[0_0_12px_rgba(0,210,180,0.2)]">
                    {result.uniprot_id || 'TARGET'}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-white/[0.04] text-slate-300 num-font border border-white/[0.08]">
                    EC: {result.ec_number}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {result.thermostability_category}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  {result.name || 'Industrial Biocatalyst Target'}
                </h3>
                <p className="text-xs text-slate-400 italic">
                  Organism: {result.organism} &bull; Sequence: <span className="num-font text-slate-200 font-semibold">{result.sequence_length}</span> residues
                </p>
              </div>

              <div className="text-right space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">
                  Model Provenance
                </span>
                <div className="text-xs font-mono font-semibold text-[#00D2B4] bg-[#090C14] px-3.5 py-2 rounded-xl border border-white/[0.08]">
                  {result.model_provenance || 'PyTorch Fusion (best_fusion_model.pt)'}
                </div>
              </div>
            </div>

            {/* Dual Regression Heads Big Metric Display */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              
              {/* Head 1: Tm Midpoint */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FF6B4A]/10 via-[#151A28] to-[#121624] border border-[#FF6B4A]/30 p-6 sm:p-7 shadow-[0_8px_32px_rgba(255,107,74,0.15)]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black uppercase tracking-wider text-[#FFA07A] flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#FF6B4A]" />
                    <span>Head 1: Melting Temperature</span>
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FF6B4A]/20 text-[#FFA07A] border border-[#FF6B4A]/30">
                    Tm Midpoint
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFA07A] via-[#FF6B4A] to-[#F59E0B] num-font tracking-tight">
                    {result.predicted_tm_celsius}
                  </span>
                  <span className="text-2xl font-bold text-slate-400">°C</span>
                </div>
                <div className="mt-4 text-xs text-slate-300 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                  <span className="text-slate-400">95% Confidence Interval:</span>
                  <span className="num-font font-bold text-[#FFA07A]">
                    [{result.tm_confidence_interval?.[0]}°C – {result.tm_confidence_interval?.[1]}°C]
                  </span>
                </div>
              </div>

              {/* Head 2: Operational Residual Activity */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00D2B4]/10 via-[#151A28] to-[#121624] border border-[#00D2B4]/30 p-6 sm:p-7 shadow-[0_8px_32px_rgba(0,210,180,0.15)]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black uppercase tracking-wider text-[#5EEAD4] flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#00D2B4]" />
                    <span>Head 2: Operational Residual Activity</span>
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#00D2B4]/20 text-[#5EEAD4] border border-[#00D2B4]/30">
                    60 min @ 65°C
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#5EEAD4] via-[#00D2B4] to-[#38BDF8] num-font tracking-tight">
                    {result.predicted_operational_residual_activity_pct}
                  </span>
                  <span className="text-2xl font-bold text-slate-400">%</span>
                </div>
                <div className="mt-4 text-xs text-slate-300 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                  <span className="text-slate-400">Catalytic Rate Retention:</span>
                  <span className="num-font font-bold text-[#5EEAD4]">
                    [{result.residual_activity_confidence_interval?.[0]}% – {result.residual_activity_confidence_interval?.[1]}%]
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Interactive Per-Residue Stability Profile */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00D2B4]" />
                  <span>Per-Residue Stability Horizon &amp; AlphaFold2 Coordinates</span>
                </h4>
                <p className="text-xs text-slate-400">
                  Residues scoring &lt; 0.45 indicate solvent-exposed, high-entropy thermolabile hotspots prone to local thermal unfolding.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-[#FFA07A]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B4A]"></span>
                  Thermolabile (&lt; 0.45)
                </span>
                <span className="flex items-center gap-1.5 text-[#5EEAD4]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00D2B4]"></span>
                  Stable Core (&gt; 0.65)
                </span>
              </div>
            </div>

            <PerResidueChart data={result.per_residue_stability_profile} />
          </div>

          {/* In Silico Mutagenesis Screen Cards */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/[0.08] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Dna className="w-4 h-4 text-[#00D2B4]" />
                  <span>In Silico Mutagenesis Screen — Top Stabilizing Candidate Mutations</span>
                </h4>
                <p className="text-xs text-slate-400">
                  Point substitutions predicted to decrease backbone conformational entropy in flexible surface loops.
                </p>
              </div>

              <button
                onClick={() => onSelectForEngineering(result)}
                className="btn-aurora px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <span>Open in Mutagenesis Workbench</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {result.top_stabilizing_mutations?.map((mut, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl p-5 bg-[#090C14] border border-white/[0.08] hover:border-[#00D2B4]/50 transition-all space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="num-font text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FFA07A] to-[#FF6B4A]">
                      {mut.mutation}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#00D2B4]/15 text-[#5EEAD4] border border-[#00D2B4]/30">
                      Rank #{idx + 1}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-white/[0.02] p-3 rounded-xl border border-white/[0.04]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Predicted ΔΔTm</span>
                      <span className="num-font font-black text-[#FFA07A] text-sm">+{mut.delta_tm} °C</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Mutant Tm</span>
                      <span className="num-font font-black text-white text-sm">{mut.predicted_mutant_tm} °C</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-snug italic pt-1 border-t border-white/[0.06]">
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
