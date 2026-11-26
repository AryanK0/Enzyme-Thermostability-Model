const mongoose = require('mongoose');

const BenchmarkSchema = new mongoose.Schema({
  version: { type: String, default: 'v1.0.0' },
  evaluated_at: { type: Date, default: Date.now },
  dataset_summary: {
    test_set_size: Number,
    cluster_threshold: String,
    independent_evaluation: Boolean
  },
  models_comparison: { type: mongoose.Schema.Types.Mixed },
  statistical_tests: { type: mongoose.Schema.Types.Mixed },
  class_breakdown: { type: mongoose.Schema.Types.Mixed },
  target_enzymes_evaluation: { type: mongoose.Schema.Types.Mixed },
  scatter_plot_data: { type: mongoose.Schema.Types.Mixed }
}, {
  timestamps: true
});

module.exports = mongoose.models.Benchmark || mongoose.model('Benchmark', BenchmarkSchema);
