const bcrypt = require('bcryptjs');
const User = require('../models/User');

// GET /api/users/me
exports.me = async (req, res, next) => {
  try {
    const u = await User.publicById(req.user.id);
    if (!u) return res.status(404).json({ error: 'Not found' });
    res.json(u);
  } catch (e) { next(e); }
};

// PUT /api/users/me
exports.updateMe = async (req, res, next) => {
  try {
    const { email, fullName, currentPassword, newPassword } = req.body;
    const u = await User.findById(req.user.id);
    if (!u) return res.status(404).json({ error: 'Not found' });

    if (newPassword) {
      if (!currentPassword) return res.status(400).json({ error: 'currentPassword required' });
      const ok = await bcrypt.compare(currentPassword, u.password_hash);
      if (!ok) return res.status(401).json({ error: 'Current password incorrect' });
      await User.updatePassword(u.id, await bcrypt.hash(newPassword, 10));
    }
    const updated = await User.updateProfile(u.id, { email, fullName });
    res.json(updated);
  } catch (e) { next(e); }
};

// GET /api/users (admin)
exports.list = async (_req, res, next) => {
  try { res.json(await User.listPublic()); } catch (e) { next(e); }
};

// PUT /api/users/:id/role (admin)
exports.setRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: 'invalid role' });
    const updated = await User.setRole(req.params.id, role);
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json(updated);
  } catch (e) { next(e); }
};
