const Enzyme = require('../models/Enzyme');
const { getIsConnected, fallbackStore } = require('../database/db');

// GET /api/enzymes - List and filter curated industrial enzymes
exports.getEnzymes = async (req, res) => {
  try {
    const { enzyme_class, organism, thermo_cat, search, limit = 50, page = 1 } = req.query;
    const isDb = getIsConnected();

    if (isDb) {
      let query = {};
      if (enzyme_class) query.enzyme_class = enzyme_class;
      if (thermo_cat) query.thermostability_category = thermo_cat;
      if (organism) query.organism = new RegExp(organism, 'i');
      if (search) {
        query.$or = [
          { uniprot_id: new RegExp(search, 'i') },
          { name: new RegExp(search, 'i') },
          { organism: new RegExp(search, 'i') },
          { ec_number: new RegExp(search, 'i') }
        ];
      }

      const total = await Enzyme.countDocuments(query);
      const enzymes = await Enzyme.find(query)
        .sort({ is_curated_anchor: -1, tm_celsius: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));

      return res.json({
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        data: enzymes
      });
    } else {
      // Fallback in-memory filter
      let filtered = [...fallbackStore.enzymes];
      if (enzyme_class) filtered = filtered.filter(e => e.enzyme_class === enzyme_class);
      if (thermo_cat) filtered = filtered.filter(e => e.thermostability_category === thermo_cat);
      if (organism) filtered = filtered.filter(e => e.organism.toLowerCase().includes(organism.toLowerCase()));
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(e => 
          e.uniprot_id.toLowerCase().includes(s) ||
          e.name.toLowerCase().includes(s) ||
          e.organism.toLowerCase().includes(s) ||
          e.ec_number.toLowerCase().includes(s)
        );
      }
      
      const total = filtered.length;
      const start = (page - 1) * limit;
      const data = filtered.slice(start, start + parseInt(limit));

      return res.json({
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        data
      });
    }
  } catch (error) {
    console.error('Error fetching enzymes:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/enzymes/:id - Get specific enzyme by UniProt ID or DB ID
exports.getEnzymeById = async (req, res) => {
  try {
    const id = req.params.id.toUpperCase();
    const isDb = getIsConnected();

    if (isDb) {
      let enzyme = await Enzyme.findOne({ uniprot_id: id });
      if (!enzyme && id.match(/^[0-9a-fA-F]{24}$/)) {
        enzyme = await Enzyme.findById(id);
      }
      if (!enzyme) return res.status(404).json({ error: `Enzyme ${id} not found` });
      return res.json(enzyme);
    } else {
      const enzyme = fallbackStore.enzymes.find(e => e.uniprot_id.toUpperCase() === id);
      if (!enzyme) return res.status(404).json({ error: `Enzyme ${id} not found` });
      return res.json(enzyme);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/enzymes/statistics/summary - Overview stats
exports.getEnzymeStats = async (req, res) => {
  try {
    const isDb = getIsConnected();
    let enzymes = isDb ? await Enzyme.find() : fallbackStore.enzymes;

    const stats = {
      total_enzymes: enzymes.length,
      class_counts: {},
      category_counts: {},
      avg_tm: 0,
      avg_residual_activity: 0,
      avg_plddt: 0
    };

    let totalTm = 0;
    let totalRes = 0;
    let totalPlddt = 0;

    enzymes.forEach(e => {
      stats.class_counts[e.enzyme_class] = (stats.class_counts[e.enzyme_class] || 0) + 1;
      stats.category_counts[e.thermostability_category] = (stats.category_counts[e.thermostability_category] || 0) + 1;
      totalTm += e.tm_celsius || 0;
      totalRes += e.residual_activity_pct || 0;
      totalPlddt += e.mean_plddt || 0;
    });

    if (enzymes.length > 0) {
      stats.avg_tm = Math.round((totalTm / enzymes.length) * 10) / 10;
      stats.avg_residual_activity = Math.round((totalRes / enzymes.length) * 10) / 10;
      stats.avg_plddt = Math.round((totalPlddt / enzymes.length) * 10) / 10;
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
