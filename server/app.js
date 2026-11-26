require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const { connectDB } = require('./database/db');
const apiRoutes = require('./routes/api');

const app = express();

// Connect Database (with automatic fallback to embedded file/memory store)
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// REST API Routes
app.use('/api', apiRoutes);

// Root Welcome / Documentation Endpoint
app.get('/api-info', (req, res) => {
  res.json({
    project: 'A Structure-Aware Protein Language Model for Predicting Operational Thermostability of Industrial Enzymes',
    investigators: [
      { name: 'Manvi Jain', student_id: '7024000091' },
      { name: 'Sneha Bansal', student_id: '7024000090' },
      { name: 'Khusboo Gaur', student_id: '7024000088' }
    ],
    architecture: 'StructureAwareFusionModel (Cross-Attention Sequence + AlphaFold2 Descriptors)',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      enzymes: '/api/enzymes',
      predict: '/api/predict',
      benchmarks: '/api/benchmarks',
      uniprot: '/api/uniprot/:id'
    }
  });
});

// Serve static frontend build if available (for local single-server serving)
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

module.exports = app;
