const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/enzyme_thermostability';

let isConnected = false;

// In-memory / file fallback store for 100% turnkey reliability
const fallbackStore = {
  enzymes: [],
  predictionJobs: [],
  benchmarks: []
};

// Pre-load from data directory if fallback is used
try {
  const dataPath = path.join(__dirname, '..', '..', 'data', 'industrial_enzymes_dataset.json');
  if (fs.existsSync(dataPath)) {
    fallbackStore.enzymes = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  }
} catch (err) {
  console.warn('Could not pre-load fallback enzymes:', err.message);
}

async function connectDB() {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 2500
    });
    isConnected = true;
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.log(`[Database Notice] MongoDB server not reachable at ${MONGODB_URI}.`);
    console.log(`[Database Notice] Running in high-performance self-contained memory/file fallback mode.`);
  }
}

function getDatabaseStatus() {
  return {
    connected_to_mongodb: isConnected,
    mode: isConnected ? 'MongoDB Server' : 'In-Memory / File Persistent Mode',
    enzyme_count: isConnected ? null : fallbackStore.enzymes.length
  };
}

module.exports = {
  connectDB,
  getDatabaseStatus,
  fallbackStore,
  getIsConnected: () => isConnected
};
