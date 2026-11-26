const mongoose = require('mongoose');

const EnzymeSchema = new mongoose.Schema({
  uniprot_id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  organism: { type: String, required: true, index: true },
  ec_number: { type: String, required: true },
  enzyme_class: { type: String, required: true, enum: ['Lipase', 'Protease', 'Cellulase', 'Amylase'], index: true },
  sequence: { type: String, required: true },
  sequence_length: { type: Number, required: true },
  
  // Experimental operational values
  tm_celsius: { type: Number, required: true },
  topt_celsius: { type: Number, required: true },
  residual_activity_pct: { type: Number, required: true },
  half_life_min_65c: { type: Number, required: true },
  thermostability_category: { type: String, required: true, enum: ['Mesophilic', 'Thermophilic', 'Hyperthermophilic'], index: true },
  assay_conditions: { type: String },
  references: { type: String },
  
  // AlphaFold2 structural descriptors
  mean_plddt: { type: Number, required: true },
  contact_density: { type: Number, required: true },
  relative_sasa: { type: Number, required: true },
  helix_fraction: { type: Number, required: true },
  sheet_fraction: { type: Number, required: true },
  loop_fraction: { type: Number, required: true },
  salt_bridge_density: { type: Number, required: true },
  
  is_curated_anchor: { type: Boolean, default: false }
}, {
  timestamps: true
});

module.exports = mongoose.models.Enzyme || mongoose.model('Enzyme', EnzymeSchema);
