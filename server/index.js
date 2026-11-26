const app = require('./app');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 5000;
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');

// Start listening if not running inside a serverless lambda wrapper
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`[Express] Production server running on http://localhost:${PORT}`);
    console.log(`[Express] REST API available at http://localhost:${PORT}/api/health`);
    if (fs.existsSync(clientDistPath)) {
      console.log(`[Express] Serving interactive UI from ${clientDistPath}`);
    }
  });
}

module.exports = app;
