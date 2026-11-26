const mongoose = require('mongoose');

const PredictionJobSchema = new mongoose.Schema({
  job_id: { type: String, required: true, unique: true, index: true },
  input_type: { type: String, enum: ['uniprot_id', 'raw_sequence'], required: true },
  uniprot_id: { type: String },
  protein_name: { type: String, default: 'Enzyme' },
  organism: { type: String, default: 'Unknown' },
  ec_number: { type: String, default: '3.x.x.x' },
  sequence: { type: String, required: true },
  sequence_length: { type: Number, required: true },
  
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'completed', index: true },
  error_message: { type: String },
  
  // Model Output
  predicted_tm_celsius: { type: Number },
  tm_confidence_interval: [{ type: Number }],
  predicted_operational_residual_activity_pct: { type: Number },
  residual_activity_confidence_interval: [{ type: Number }],
  thermostability_category: { type: String },
  
  // Residue Level Analysis
  thermolabile_hotspots_count: { type: Number, default: 0 },
  thermolabile_hotspots: [{
    position: Number,
    wild_type: String,
    stability_score: Number,
    engineering_suggestion: String
  }],
  top_stabilizing_mutations: [{
    mutation: String,
    position: Number,
    from_aa: String,
    to_aa: String,
    predicted_tm: Number,
    delta_tm: Number,
    predicted_residual_activity: Number,
    delta_residual_activity: Number,
    stabilizing: Boolean
  }],
  per_residue_stability_profile: [{ type: Number }],
  
  execution_time_ms: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.models.PredictionJob || mongoose.model('PredictionJob', PredictionJobSchema);
