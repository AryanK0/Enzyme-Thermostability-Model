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
      case 'Lipase': return 'bg-[#FFF3EB] text-[#EF5F18] border-[#EF5F18]/30';
      case 'Protease': return 'bg-[#F2F1FA] text-[#261A66] border-[#261A66]/30';
      case 'Cellulase': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Amylase': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl shadow-card border border-[#E2E5F2] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EF5F18]">
              <Database className="w-4 h-4 fill-current" />
              <span>Objective 1 Benchmark Data</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#261A66] tracking-tight">
              Curated Industrial Enzyme Database (320 Entries)
            </h2>
            <p className="text-xs text-[#261A66]/70 max-w-2xl">
              Non-redundant industrial biocatalysts across 4 classes with experimental stability annotations (Tm, Topt, residual activity % after thermal stress) and AlphaFold2 structures (mean pLDDT &gt; 70).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-[#F5F6FC] border border-[#E2E5F2] text-right">
              <span className="text-[10px] uppercase font-bold text-[#261A66]/60 block">Enzyme Records</span>
              <span className="num-font text-xl font-black text-[#EF5F18]">{total}</span>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#E2E5F2]">
          <form onSubmit={handleSearchSubmit} className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-[#261A66]/40 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by UniProt ID, name, or organism..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6FC] border border-[#E2E5F2] text-xs font-medium text-[#261A66] outline-none focus:border-[#EF5F18] focus:bg-white transition-all"
            />
          </form>

          <div>
            <select
              value={selectedClass}
              onChange={(e) => { setSelectedClass(e.target.value); setPage(1); }}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6FC] border border-[#E2E5F2] text-xs font-semibold text-[#261A66] outline-none focus:border-[#EF5F18]"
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
              className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6FC] border border-[#E2E5F2] text-xs font-semibold text-[#261A66] outline-none focus:border-[#EF5F18]"
            >
              <option value="">All Thermal Categories</option>
              <option value="Hyperthermostable">Hyperthermostable (Tm &ge; 75°C)</option>
              <option value="Thermostable">Thermostable (Tm 60–75°C)</option>
              <option value="Moderately Thermostable">Moderately Thermostable (Tm 45–60°C)</option>
              <option value="Mesophilic">Mesophilic (Tm &lt; 45°C)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-white rounded-3xl shadow-card border border-[#E2E5F2] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#261A66] text-white uppercase text-[10px] tracking-wider font-extrabold">
                <th className="py-3.5 px-4">UniProt ID</th>
                <th className="py-3.5 px-4">Enzyme Name</th>
                <th className="py-3.5 px-4">Class &amp; EC</th>
                <th className="py-3.5 px-4">Organism</th>
                <th className="py-3.5 px-4 text-right">Tm (°C)</th>
                <th className="py-3.5 px-4 text-right">Topt (°C)</th>
                <th className="py-3.5 px-4 text-right">Residual Act (%)</th>
                <th className="py-3.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5F2] text-[#261A66]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#261A66]/60">
                    <div className="w-6 h-6 border-2 border-[#EF5F18] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Loading curated enzyme catalog...
                  </td>
                </tr>
              ) : enzymes.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#261A66]/60">
                    No enzymes matched the current search criteria.
                  </td>
                </tr>
              ) : (
                enzymes.map((enz) => (
                  <tr key={enz.uniprot_id} className="hover:bg-[#F5F6FC] transition-colors">
                    <td className="py-3 px-4 font-bold num-font text-[#261A66]">
                      <a
                        href={`https://rest.uniprot.org/uniprotkb/${enz.uniprot_id}.txt`}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[#EF5F18] inline-flex items-center gap-1"
                      >
                        <span>{enz.uniprot_id}</span>
                        <ExternalLink className="w-3 h-3 opacity-40 hover:opacity-100" />
                      </a>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#261A66]">
                      {enz.name}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getClassBadge(enz.enzyme_class)}`}>
                        {enz.enzyme_class}
                      </span>
                      <span className="text-[10px] font-mono text-[#261A66]/60 ml-1.5">{enz.ec_number}</span>
                    </td>
                    <td className="py-3 px-4 italic text-[#261A66]/70 truncate max-w-[160px]">
                      {enz.organism}
                    </td>
                    <td className="py-3 px-4 text-right num-font font-bold text-[#EF5F18]">
                      {enz.experimental_tm_celsius} °C
                    </td>
                    <td className="py-3 px-4 text-right num-font font-semibold text-[#261A66]">
                      {enz.optimal_temperature_celsius} °C
                    </td>
                    <td className="py-3 px-4 text-right num-font font-bold text-[#261A66]">
                      {enz.operational_residual_activity_pct} %
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onSelectEnzyme(enz.uniprot_id)}
                        className="px-3 py-1 rounded-lg bg-[#F5F6FC] hover:bg-[#EF5F18] hover:text-white border border-[#E2E5F2] hover:border-[#EF5F18] text-[#261A66] font-bold text-[11px] transition-all cursor-pointer inline-flex items-center gap-1"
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
        <div className="p-4 bg-[#F5F6FC] border-t border-[#E2E5F2] flex items-center justify-between text-xs">
          <span className="text-[#261A66]/60">
            Showing Page <strong className="text-[#261A66]">{page}</strong> of <strong className="text-[#261A66]">{Math.ceil(total / 20) || 1}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E5F2] text-[#261A66] font-bold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page * 20 >= total}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E5F2] text-[#261A66] font-bold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
