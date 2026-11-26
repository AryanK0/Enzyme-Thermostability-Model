const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Enzyme = require('./models/Enzyme');
const Benchmark = require('./models/Benchmark');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/enzyme_thermostability';

async function seed() {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB.');

    // 1. Seed enzymes dataset
    const dataPath = path.join(__dirname, '..', 'data', 'industrial_enzymes_dataset.json');
    if (fs.existsSync(dataPath)) {
      const enzymes = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
      await Enzyme.deleteMany({});
      await Enzyme.insertMany(enzymes);
      console.log(`Seeded ${enzymes.length} industrial enzymes.`);
    }

    // 2. Seed benchmark results if exists
    const benchPath = path.join(__dirname, '..', 'ml_model', 'benchmark_results.json');
    if (fs.existsSync(benchPath)) {
      const benchData = JSON.parse(fs.readFileSync(benchPath, 'utf-8'));
      await Benchmark.deleteMany({});
      await Benchmark.create(benchData);
      console.log('Seeded benchmark evaluation results.');
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.warn('Seed notice: MongoDB not accessible, data will run via self-contained file store.', err.message);
    process.exit(0);
  }
}

seed();
