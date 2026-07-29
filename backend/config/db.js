// PostgreSQL connection pool + schema bootstrap.
// Uses `pg`. Configure via DATABASE_URL (preferred) or PG* env vars.
const { Pool } = require('pg');

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined,
    })
  : new Pool({
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT || 5432),
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD || 'postgres',
      database: process.env.PGDATABASE || 'helpdesk',
    });

pool.on('error', (err) => {
  // eslint-disable-next-line no-console
  console.error('[pg] idle client error', err);
});

// Thin helper — returns rows directly.
async function query(text, params) {
  const res = await pool.query(text, params);
  return res.rows;
}
async function one(text, params) {
  const rows = await query(text, params);
  return rows[0] || null;
}

// --- Schema ---------------------------------------------------------------
async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id                   TEXT PRIMARY KEY,
      username             TEXT UNIQUE NOT NULL,
      email                TEXT,
      full_name            TEXT,
      password_hash        TEXT NOT NULL,
      role                 TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
      security_question    TEXT NOT NULL,
      security_answer_hash TEXT NOT NULL,
      created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id           TEXT PRIMARY KEY,
      user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assignee_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
      title        TEXT NOT NULL,
      description  TEXT NOT NULL,
      category     TEXT NOT NULL DEFAULT 'general',
      priority     TEXT NOT NULL DEFAULT 'medium'
                   CHECK (priority IN ('low','medium','high','urgent')),
      status       TEXT NOT NULL DEFAULT 'open'
                   CHECK (status IN ('open','in-progress','resolved','closed')),
      created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ticket_history (
      id         BIGSERIAL PRIMARY KEY,
      ticket_id  TEXT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      action     TEXT NOT NULL,
      by_user    TEXT NOT NULL,
      at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_tickets_user     ON tickets(user_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_assignee ON tickets(assignee_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_status   ON tickets(status);
  `);
}

module.exports = { pool, query, one, init };
