const fs = require('fs');
const path = require('path');
const Benchmark = require('../models/Benchmark');
const { getIsConnected, fallbackStore } = require('../database/db');

const BENCHMARK_FILE = path.join(__dirname, '..', '..', 'ml_model', 'benchmark_results.json');

// GET /api/benchmarks - Get comparative model benchmark evaluation
exports.getBenchmarks = async (req, res) => {
  try {
    if (fs.existsSync(BENCHMARK_FILE)) {
      const data = JSON.parse(fs.readFileSync(BENCHMARK_FILE, 'utf-8'));
      return res.json(data);
    }

    if (getIsConnected()) {
      const latest = await Benchmark.findOne().sort({ createdAt: -1 });
      if (latest) return res.json(latest);
    }

    if (fallbackStore.benchmarks.length > 0) {
      return res.json(fallbackStore.benchmarks[0]);
    }

    return res.status(404).json({ error: 'Benchmark results not yet generated. Please run benchmark suite.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
