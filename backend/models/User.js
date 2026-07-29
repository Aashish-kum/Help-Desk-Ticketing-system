// User model — PostgreSQL data access.
const { query, one } = require('../config/db');

const publicCols =
  'id, username, email, full_name AS "fullName", role, created_at AS "createdAt"';

module.exports = {
  findByUsername(username) {
    return one('SELECT * FROM users WHERE username = $1', [username]);
  },
  findById(id) {
    return one('SELECT * FROM users WHERE id = $1', [id]);
  },
  publicById(id) {
    return one(`SELECT ${publicCols} FROM users WHERE id = $1`, [id]);
  },
  listPublic() {
    return query(`SELECT ${publicCols} FROM users ORDER BY created_at DESC`);
  },
  async create(u) {
    await query(
      `INSERT INTO users (id, username, email, full_name, password_hash, role,
                          security_question, security_answer_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [u.id, u.username, u.email, u.fullName, u.passwordHash, u.role,
       u.securityQuestion, u.securityAnswerHash],
    );
    return this.publicById(u.id);
  },
  async updateProfile(id, { email, fullName }) {
    await query(
      `UPDATE users
          SET email     = COALESCE($1, email),
              full_name = COALESCE($2, full_name)
        WHERE id = $3`,
      [email ?? null, fullName ?? null, id],
    );
    return this.publicById(id);
  },
  async updatePassword(id, passwordHash) {
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
  },
  async setRole(id, role) {
    await query('UPDATE users SET role = $1 WHERE id = $2', [role, id]);
    return this.publicById(id);
  },
};
