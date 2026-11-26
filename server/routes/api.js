const express = require('express');
const router = express.Router();

const enzymeController = require('../controllers/enzymeController');
const predictController = require('../controllers/predictController');
const benchmarkController = require('../controllers/benchmarkController');
const uniprotController = require('../controllers/uniprotController');
const { getDatabaseStatus } = require('../database/db');

// Health & System Info
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Structure-Aware Protein Language Model for Predicting Operational Thermostability',
    database: getDatabaseStatus()
  });
});

// Enzyme Catalog
router.get('/enzymes', enzymeController.getEnzymes);
router.get('/enzymes/stats', enzymeController.getEnzymeStats);
router.get('/enzymes/:id', enzymeController.getEnzymeById);

// ML Prediction & Mutagenesis Scan
router.post('/predict', predictController.runPrediction);
router.get('/predict/jobs', predictController.getPredictionJobs);

// Objective 3 Benchmarks
router.get('/benchmarks', benchmarkController.getBenchmarks);

// UniProt Proxy
router.get('/uniprot/:id', uniprotController.getUniProtDetails);

module.exports = router;
