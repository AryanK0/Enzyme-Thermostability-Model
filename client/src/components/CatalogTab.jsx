import React, { useState, useEffect } from 'react';
import { Database, Search, Filter, ExternalLink, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export default function CatalogTab({ onSelectEnzyme }) {
  const [enzymes, setEnzymes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedThermo, setSelectedThermo] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchEnzymes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 20,
        search,
        enzyme_class: selectedClass,
        thermo_cat: selectedThermo
      });
      const res = await fetch(`/api/enzymes?${params.toString()}`);
      const json = await res.json();
      setEnzymes(json.data || []);
      setTotal(json.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnzymes();
  }, [page, selectedClass, selectedThermo]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEnzymes();
  };

  const getClassBadge = (cls) => {
    switch (cls) {
      case 'Lipase': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'Protease': return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
      case 'Cellulase': return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
      case 'Amylase': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      default: return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#00D2B4]">
              <Database className="w-4 h-4 text-[#00D2B4]" />
              <span>Objective 1 Curated Benchmark Dataset</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Curated Industrial Enzyme Database (320 Entries)
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl">
              Non-redundant industrial biocatalysts across 4 major classes with experimental stability annotations (Tm, Topt, operational residual activity %) and AlphaFold2 3D structural descriptors (mean pLDDT &gt; 70).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-5 py-3 rounded-2xl bg-[#090C14] border border-white/[0.08] text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">Enzyme Records</span>
              <span className="num-font text-2xl font-black text-[#00D2B4]">{total}</span>
            </div>
          </div>
        </div>

        {/* Filter & Search Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/[0.06]">
          <form onSubmit={handleSearchSubmit} className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by UniProt ID, name, or organism..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#090C14] border border-white/[0.08] text-xs font-medium text-white outline-none focus:border-[#00D2B4] transition-all"
            />
          </form>

          <div>
            <select
              value={selectedClass}
              onChange={(e) => { setSelectedClass(e.target.value); setPage(1); }}
              className="w-full px-4 py-3 rounded-2xl bg-[#090C14] border border-white/[0.08] text-xs font-semibold text-slate-300 outline-none focus:border-[#00D2B4]"
            >
              <option value="">All Enzyme Classes</option>
              <option value="Lipase">Lipases (80 entries)</option>
              <option value="Protease">Proteases (80 entries)</option>
              <option value="Cellulase">Cellulases (80 entries)</option>
              <option value="Amylase">Amylases (80 entries)</option>
            </select>
          </div>

          <div>
            <select
              value={selectedThermo}
              onChange={(e) => { setSelectedThermo(e.target.value); setPage(1); }}
              className="w-full px-4 py-3 rounded-2xl bg-[#090C14] border border-white/[0.08] text-xs font-semibold text-slate-300 outline-none focus:border-[#00D2B4]"
            >
              <option value="">All Thermal Classes</option>
              <option value="Hyperthermostable">Hyperthermostable (Tm &ge; 75°C)</option>
              <option value="Thermostable">Thermostable (Tm 60–75°C)</option>
              <option value="Moderately Thermostable">Moderately Thermostable (Tm 45–60°C)</option>
              <option value="Mesophilic">Mesophilic (Tm &lt; 45°C)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="glass-card rounded-3xl overflow-hidden border border-white/[0.08]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#090C14] text-slate-400 uppercase text-[10px] tracking-wider font-extrabold border-b border-white/[0.06]">
                <th className="py-4 px-5">UniProt ID</th>
                <th className="py-4 px-5">Enzyme Name</th>
                <th className="py-4 px-5">Class &amp; EC</th>
                <th className="py-4 px-5">Organism</th>
                <th className="py-4 px-5 text-right">Tm (°C)</th>
                <th className="py-4 px-5 text-right">Topt (°C)</th>
                <th className="py-4 px-5 text-right">Residual Act (%)</th>
                <th className="py-4 px-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center text-slate-500">
                    <div className="w-6 h-6 border-2 border-[#00D2B4] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Querying curated industrial enzyme dataset...
                  </td>
                </tr>
              ) : enzymes.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center text-slate-500">
                    No enzymes matched the current search criteria.
                  </td>
                </tr>
              ) : (
                enzymes.map((enz) => (
                  <tr key={enz.uniprot_id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-3.5 px-5 font-bold num-font text-white">
                      <a
                        href={`https://rest.uniprot.org/uniprotkb/${enz.uniprot_id}.txt`}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[#00D2B4] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>{enz.uniprot_id}</span>
                        <ExternalLink className="w-3 h-3 opacity-30 group-hover:opacity-100" />
                      </a>
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-white">
                      {enz.name}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getClassBadge(enz.enzyme_class)}`}>
                        {enz.enzyme_class}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 ml-2">{enz.ec_number}</span>
                    </td>
                    <td className="py-3.5 px-5 italic text-slate-400 truncate max-w-[170px]">
                      {enz.organism}
                    </td>
                    <td className="py-3.5 px-5 text-right num-font font-black text-[#FFA07A]">
                      {enz.experimental_tm_celsius} °C
                    </td>
                    <td className="py-3.5 px-5 text-right num-font font-semibold text-slate-300">
                      {enz.optimal_temperature_celsius} °C
                    </td>
                    <td className="py-3.5 px-5 text-right num-font font-black text-[#5EEAD4]">
                      {enz.operational_residual_activity_pct} %
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <button
                        onClick={() => onSelectEnzyme(enz.uniprot_id)}
                        className="px-3 py-1 rounded-xl bg-white/[0.04] hover:bg-[#00D2B4] hover:text-[#061118] border border-white/[0.08] hover:border-[#00D2B4] text-slate-200 font-bold text-[11px] transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Predict</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-[#090C14] border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing Page <strong className="text-white num-font">{page}</strong> of <strong className="text-white num-font">{Math.ceil(total / 20) || 1}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 font-bold disabled:opacity-30 cursor-pointer hover:bg-white/[0.08]"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page * 20 >= total}
              className="px-3.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 font-bold disabled:opacity-30 cursor-pointer hover:bg-white/[0.08]"
            >
              Next
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
