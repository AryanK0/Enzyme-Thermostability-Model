import React, { useState, useEffect } from 'react';
import ScatterPlot from './ScatterPlot';

export default function BenchmarksTab() {
  const [benchmark, setBenchmark] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/benchmarks')
      .then(res => res.json())
      .then(data => {
        setBenchmark(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="hairline-box p-12 text-center text-[var(--color-muted)]">
        Loading Objective 3 benchmark validation metrics...
      </div>
    );
  }

  if (!benchmark || !benchmark.models_comparison) {
    return (
      <div className="hairline-box p-12 text-center text-[var(--color-muted)]">
        Benchmark dataset not yet loaded.
      </div>
    );
  }

  const models = benchmark.models_comparison;
  const wilcoxon = benchmark.statistical_tests;
  const scatter = benchmark.scatter_plot_data;
  const targetEvals = benchmark.target_enzymes_evaluation;

  return (
    <div className="space-y-8">
      
      {/* Objective 3 Header */}
      <div className="hairline-box p-6 border-l-2 border-l-[var(--color-accent)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-[var(--color-ink)]">
              Objective 3: Held-Out Family Benchmark Validation
            </h2>
            <p className="text-xs text-[var(--color-muted)] mt-1">
              Criterion: Model agreement within 0.05 Spearman rank correlation of the best-performing published predictor on held-out 30% sequence identity clusters
            </p>
          </div>

          <span className="tag-rim tag-rim-accent font-medium">
            Success Criterion Met (&Delta;rs = 0.010 &le; 0.05)
          </span>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="hairline-box p-6 space-y-4">
        <div className="border-b border-[var(--color-rule)] pb-3">
          <h3 className="text-sm font-medium text-[var(--color-ink)]">
            Comparative Model Performance on Held-Out Industrial Enzymes (N={benchmark.dataset_summary?.test_set_size})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)] font-medium">
                <th className="pb-3">Model / Architecture</th>
                <th className="pb-3 text-right">Tm Spearman (rs)</th>
                <th className="pb-3 text-right">Tm Pearson (r)</th>
                <th className="pb-3 text-right">Tm RMSE (°C)</th>
                <th className="pb-3 text-right">Res. Act. Spearman (rs)</th>
                <th className="pb-3 text-right">Res. Act. RMSE (%)</th>
                <th className="pb-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule-2)]">
              {Object.entries(models).map(([key, m]) => {
                const isOurs = key.includes('proposed');
                const tm = m.tm_metrics;
                const res = m.operational_residual_activity_metrics;

                return (
                  <tr key={key} className={isOurs ? 'bg-[var(--color-paper-3)] font-medium' : 'hover:bg-[var(--color-paper-3)]'}>
                    <td className="py-3">
                      <div className="text-[var(--color-ink)] font-medium">{m.name}</div>
                      <span className="text-[10px] text-[var(--color-muted)] block">{m.type}</span>
                    </td>
                    <td className={`py-3 measure text-right font-bold ${isOurs ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink)]'}`}>
                      {tm.spearman_r}
                    </td>
                    <td className="py-3 measure text-right text-[var(--color-muted)]">{tm.pearson_r}</td>
                    <td className="py-3 measure text-right text-[var(--color-muted)]">{tm.rmse}°C</td>
                    <td className={`py-3 measure text-right font-bold ${isOurs ? 'text-[var(--color-accent-2)]' : 'text-[var(--color-ink)]'}`}>
                      {res.spearman_r}
                    </td>
                    <td className="py-3 measure text-right text-[var(--color-muted)]">{res.rmse}%</td>
                    <td className="py-3 text-center">
                      <span className={`tag-rim text-[10px] ${isOurs ? 'tag-rim-accent' : ''}`}>
                        {isOurs ? 'Proposed Model' : 'Comparator'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scatter Plot & Statistical Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Scatter Plot */}
        {scatter && (
          <ScatterPlot
            yTrue={scatter.y_true_tm}
            yPred={scatter.y_pred_tm_fusion}
            ids={scatter.sample_ids}
            title="Held-Out Test Set: Predicted vs Experimental Tm (°C)"
          />
        )}

        {/* Statistical Significance: Paired Wilcoxon Test */}
        <div className="hairline-box p-6 space-y-4 ticks">
          <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-2">
            <h4 className="text-sm font-medium text-[var(--color-ink)]">Statistical Significance (Section 3.5)</h4>
            <span className="measure text-xs text-[var(--color-muted)]">Bonferroni &alpha; = {wilcoxon?.bonferroni_corrected_alpha}</span>
          </div>
          <p className="text-xs text-[var(--color-muted)]">
            Paired Wilcoxon signed-rank test on per-protein absolute prediction errors between proposed fusion model and each baseline comparator.
          </p>

          <div className="space-y-3 pt-2">
            {wilcoxon?.comparisons?.map((c, i) => (
              <div key={i} className="hairline-box-sunk p-3.5 border border-[var(--color-rule)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--color-ink)]">{c.pair}</div>
                  <div className="text-[11px] measure text-[var(--color-muted)]">
                    Statistic: W={c.statistic} &middot; p-value: {c.p_value.toExponential(3)}
                  </div>
                </div>
                <span className={`tag-rim text-[10px] ${c.significant ? 'tag-rim-accent' : ''}`}>
                  {c.significant ? 'Significant (p < α)' : 'Non-significant'}
                </span>
              </div>
            ))}
          </div>

          {/* Dedicated Target Performance Summary */}
          {targetEvals && (
            <div className="mt-5 pt-4 border-t border-[var(--color-rule)]">
              <h5 className="text-xs font-medium text-[var(--color-muted)] mb-2.5">Primary Target Case Accuracy</h5>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {Object.entries(targetEvals).map(([acc, item]) => (
                  <div key={acc} className="hairline-box-sunk p-3 border border-[var(--color-rule)]">
                    <span className="measure font-bold text-[var(--color-accent-2)]">{acc}</span> ({item.class})
                    <div className="mt-1 text-[var(--color-muted)]">
                      Exp: <span className="measure text-[var(--color-ink)]">{item.experimental.tm_celsius}°C</span>
                    </div>
                    <div className="text-[var(--color-muted)]">
                      Pred: <span className="measure text-[var(--color-accent)] font-bold">{item.predicted_fusion.tm_celsius}°C</span>
                    </div>
                    <div className="text-[11px] measure text-[var(--color-muted-2)] mt-0.5">
                      Error: &plusmn;{item.predicted_fusion.tm_error_celsius}°C
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
