// Express entry point — wires middleware, routes, static frontend, error handler.
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const db = require('./config/db');
const seedAdmin = require('./utils/seedAdmin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/users',   require('./routes/users'));
app.use('/api/tickets', require('./routes/tickets'));

// Serve the frontend at "/"
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use(require('./middleware/error'));

(async () => {
  try {
    await db.init();
    await seedAdmin();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Help Desk API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[startup] failed:', err);
    process.exit(1);
  }
})();
