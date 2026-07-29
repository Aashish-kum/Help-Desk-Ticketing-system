// Ticket model — PostgreSQL CRUD + history helpers.
const { query, one } = require('../config/db');

const baseSelect = `
  SELECT t.id,
         t.user_id     AS "userId",
         t.assignee_id AS "assigneeId",
         t.title, t.description, t.category, t.priority, t.status,
         t.created_at  AS "createdAt",
         t.updated_at  AS "updatedAt",
         u.username    AS "username",
         a.username    AS "assigneeUsername"
    FROM tickets t
    JOIN users u      ON u.id = t.user_id
    LEFT JOIN users a ON a.id = t.assignee_id
`;

function addHistory(ticketId, action, byUser) {
  return query(
    'INSERT INTO ticket_history (ticket_id, action, by_user) VALUES ($1,$2,$3)',
    [ticketId, action, byUser],
  );
}

const Ticket = {
  async create(t, byUser) {
    await query(
      `INSERT INTO tickets (id, user_id, title, description, category, priority, status)
       VALUES ($1,$2,$3,$4,$5,$6,'open')`,
      [t.id, t.userId, t.title, t.description, t.category, t.priority],
    );
    await addHistory(t.id, 'created', byUser);
    return this.findById(t.id);
  },
  async findById(id) {
    const row = await one(`${baseSelect} WHERE t.id = $1`, [id]);
    if (!row) return null;
    row.history = await query(
      'SELECT action, by_user AS by, at FROM ticket_history WHERE ticket_id = $1 ORDER BY id ASC',
      [id],
    );
    return row;
  },
  list({ scope = {}, status, q } = {}) {
    const where = [];
    const params = [];
    const add = (clause, val) => { params.push(val); where.push(clause.replace('?', `$${params.length}`)); };
    if (scope.userId)     add('t.user_id = ?',     scope.userId);
    if (scope.assigneeId) add('t.assignee_id = ?', scope.assigneeId);
    if (status)           add('t.status = ?',      status);
    if (q) {
      params.push(`%${q}%`); const p1 = `$${params.length}`;
      params.push(`%${q}%`); const p2 = `$${params.length}`;
      params.push(`%${q}%`); const p3 = `$${params.length}`;
      where.push(`(t.title ILIKE ${p1} OR t.description ILIKE ${p2} OR t.id ILIKE ${p3})`);
    }
    const sql = baseSelect
      + (where.length ? ' WHERE ' + where.join(' AND ') : '')
      + ' ORDER BY t.created_at DESC';
    return query(sql, params);
  },
  async update(id, patch, byUser) {
    const current = await this.findById(id);
    if (!current) return null;
    const sets = [];
    const params = [];
    const push = (col, val) => { params.push(val); sets.push(`${col} = $${params.length}`); };

    for (const key of ['title', 'description', 'category', 'priority', 'status']) {
      if (patch[key] !== undefined && patch[key] !== current[key]) {
        push(key, patch[key]);
        if (key === 'status') await addHistory(id, `status: ${current.status} → ${patch[key]}`, byUser);
      }
    }
    if (patch.assigneeId !== undefined && patch.assigneeId !== current.assigneeId) {
      push('assignee_id', patch.assigneeId);
      await addHistory(id, patch.assigneeId ? `assigned to user ${patch.assigneeId}` : 'unassigned', byUser);
    }
    if (sets.length) {
      sets.push(`updated_at = NOW()`);
      params.push(id);
      await query(`UPDATE tickets SET ${sets.join(', ')} WHERE id = $${params.length}`, params);
    }
    return this.findById(id);
  },
  async remove(id) {
    const res = await query('DELETE FROM tickets WHERE id = $1 RETURNING id', [id]);
    return res.length > 0;
  },
  async stats({ userId } = {}) {
    const rows = userId
      ? await query('SELECT status, COUNT(*)::int AS n FROM tickets WHERE user_id = $1 GROUP BY status', [userId])
      : await query('SELECT status, COUNT(*)::int AS n FROM tickets GROUP BY status');
    const out = { total: 0, open: 0, 'in-progress': 0, resolved: 0, closed: 0 };
    rows.forEach(r => { out[r.status] = r.n; out.total += r.n; });
    return out;
  },
};

module.exports = Ticket;
