const https = require('https');

// Helper to fetch text or json from URL
function fetchHttps(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (EnzymeThermostabilityMERN)' } }, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        return reject(new Error(`Status ${res.statusCode} from ${url}`));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

// GET /api/uniprot/:id - Live UniProt proxy and parser
exports.getUniProtDetails = async (req, res) => {
  try {
    const id = req.params.id.trim().toUpperCase();
    const jsonUrl = `https://rest.uniprot.org/uniprotkb/${id}.json`;
    const txtUrl = `https://rest.uniprot.org/uniprotkb/${id}.txt`;

    const [jsonData, rawTxt] = await Promise.all([
      fetchHttps(jsonUrl).then(JSON.parse).catch(() => null),
      fetchHttps(txtUrl).catch(() => '')
    ]);

    if (!jsonData) {
      return res.status(404).json({ error: `UniProt accession ${id} not found.` });
    }

    const name = jsonData.proteinDescription?.recommendedName?.fullName?.value || 'Unknown Enzyme';
    const organism = jsonData.organism?.scientificName || 'Unknown Organism';
    const sequence = jsonData.sequence?.value || '';
    const length = sequence.length;
    const genes = jsonData.genes?.map(g => g.geneName?.value).filter(Boolean) || [];
    
    // Extract catalytic active sites & binding sites
    const activeSites = (jsonData.features || [])
      .filter(f => ['Active site', 'Binding site', 'Site'].includes(f.type))
      .map(f => ({
        type: f.type,
        start: f.location?.start?.value,
        end: f.location?.end?.value,
        description: f.description || ''
      }));

    res.json({
      uniprot_id: id,
      name,
      organism,
      length,
      genes,
      sequence,
      active_sites: activeSites,
      raw_txt_snippet: rawTxt.slice(0, 1500)
    });

  } catch (error) {
    console.error('UniProt Fetch error:', error);
    res.status(500).json({ error: error.message });
  }
};
