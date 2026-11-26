import React, { useState, useEffect } from 'react';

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
        limit: 25,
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

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="hairline-box p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-[var(--color-ink)]">
              Curated Industrial Enzyme Database
            </h2>
            <p className="text-xs text-[var(--color-muted)] mt-1">
              Objective 1 benchmark dataset: 320 non-redundant sequences across 4 classes with experimental stability annotations and AlphaFold2 descriptors
            </p>
          </div>

          <div className="text-xs text-[var(--color-muted)]">
            <span className="tag-rim">
              Total Enrolled: <strong className="measure text-[var(--color-ink)]">{total}</strong>
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <form onSubmit={handleSearchSubmit} className="md:col-span-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by ID, Name, Organism (e.g. P37957, Bacillus)..."
              className="input-rim w-full text-xs"
            />
          </form>

          <div>
            <select
              value={selectedClass}
              onChange={(e) => { setSelectedClass(e.target.value); setPage(1); }}
              className="input-rim w-full text-xs"
            >
              <option value="">All Enzyme Classes (4)</option>
              <option value="Lipase">Lipase / Esterase (EC 3.1.1.x)</option>
              <option value="Protease">Protease (EC 3.4.21.x)</option>
              <option value="Cellulase">Cellulase (EC 3.2.1.4)</option>
              <option value="Amylase">Amylase (EC 3.2.1.1)</option>
            </select>
          </div>

          <div>
            <select
              value={selectedThermo}
              onChange={(e) => { setSelectedThermo(e.target.value); setPage(1); }}
              className="input-rim w-full text-xs"
            >
              <option value="">All Thermal Classes</option>
              <option value="Mesophilic">Mesophilic (&lt;58°C)</option>
              <option value="Thermophilic">Thermophilic (58&ndash;82°C)</option>
              <option value="Hyperthermophilic">Hyperthermophilic (&gt;82°C)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Enzymes Table */}
      <div className="hairline-box overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-3)] text-[var(--color-muted)] font-medium">
                <th className="py-3 px-4">UniProt ID</th>
                <th className="py-3 px-4">Enzyme Name</th>
                <th className="py-3 px-4">Organism</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4 text-right">Exp. Tm</th>
                <th className="py-3 px-4 text-right">Residual Act.</th>
                <th className="py-3 px-4 text-right">Mean pLDDT</th>
                <th className="py-3 px-4 text-center">Category</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule-2)]">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-[var(--color-muted)]">
                    Loading curated enzyme repository...
                  </td>
                </tr>
              ) : enzymes.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-[var(--color-muted)]">
                    No matching enzymes found.
                  </td>
                </tr>
              ) : (
                enzymes.map((enz) => {
                  const isAnchor = enz.is_curated_anchor;
                  return (
                    <tr
                      key={enz.uniprot_id}
                      className={`hover:bg-[var(--color-paper-3)] transition-colors ${
                        isAnchor ? 'bg-[var(--color-paper-2)] font-medium' : ''
                      }`}
                    >
                      <td className="py-3 px-4 measure font-bold text-[var(--color-accent-2)]">
                        {enz.uniprot_id}
                      </td>
                      <td className="py-3 px-4 text-[var(--color-ink)] max-w-[200px] truncate">
                        {enz.name}
                      </td>
                      <td className="py-3 px-4 text-[var(--color-muted)] italic">
                        {enz.organism}
                      </td>
                      <td className="py-3 px-4">
                        <span className="tag-rim text-[11px]">
                          {enz.enzyme_class}
                        </span>
                      </td>
                      <td className="py-3 px-4 measure text-right text-[var(--color-ink)]">
                        {enz.tm_celsius}°C
                      </td>
                      <td className="py-3 px-4 measure text-right text-[var(--color-accent)]">
                        {enz.residual_activity_pct}%
                      </td>
                      <td className="py-3 px-4 measure text-right text-[var(--color-muted)]">
                        {enz.mean_plddt}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`tag-rim text-[10px] ${
                          enz.thermostability_category === 'Hyperthermophilic'
                            ? 'tag-rim-accent'
                            : enz.thermostability_category === 'Thermophilic'
                            ? 'tag-rim-sky'
                            : ''
                        }`}>
                          {enz.thermostability_category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => onSelectEnzyme && onSelectEnzyme(enz.uniprot_id)}
                          className="btn-rim text-xs py-1 px-2.5"
                        >
                          Predict
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[var(--color-rule)] flex items-center justify-between text-xs text-[var(--color-muted)]">
          <span>Showing {enzymes.length} of {total} industrial enzymes</span>
          <div className="flex space-x-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-rim text-xs py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-3 py-1 bg-[var(--color-paper-3)] border border-[var(--color-rule)] measure text-[var(--color-ink)]">
              Page {page}
            </span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={enzymes.length < 25}
              className="btn-rim text-xs py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
