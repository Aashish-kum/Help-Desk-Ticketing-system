const { v4: uuid } = require('uuid');
const Ticket = require('../models/Ticket');

const isAdmin = (req) => req.user.role === 'admin';
function canAccess(req, ticket) {
  return isAdmin(req) || ticket.userId === req.user.id;
}

// GET /api/tickets
exports.list = async (req, res, next) => {
  try {
    const { status, q, mine } = req.query;
    const scope = (!isAdmin(req) || mine === '1') ? { userId: req.user.id } : { all: true };
    res.json(await Ticket.list({ scope, status, q }));
  } catch (e) { next(e); }
};

// GET /api/tickets/stats
exports.stats = async (req, res, next) => {
  try {
    res.json(isAdmin(req) ? await Ticket.stats() : await Ticket.stats({ userId: req.user.id }));
  } catch (e) { next(e); }
};

// GET /api/tickets/:id
exports.get = async (req, res, next) => {
  try {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    if (!canAccess(req, t)) return res.status(403).json({ error: 'Forbidden' });
    res.json(t);
  } catch (e) { next(e); }
};

// POST /api/tickets
exports.create = async (req, res, next) => {
  try {
    const { title, description, priority = 'medium', category = 'general' } = req.body;
    const ticket = await Ticket.create({
      id: uuid().slice(0, 8).toUpperCase(),
      userId: req.user.id,
      title: String(title).slice(0, 200),
      description: String(description).slice(0, 5000),
      priority,
      category,
    }, req.user.username);
    res.status(201).json(ticket);
  } catch (e) { next(e); }
};

// PUT /api/tickets/:id
exports.update = async (req, res, next) => {
  try {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    if (!canAccess(req, t)) return res.status(403).json({ error: 'Forbidden' });

    const patch = {};
    const b = req.body || {};
    if (b.title !== undefined)       patch.title = String(b.title).slice(0, 200);
    if (b.description !== undefined) patch.description = String(b.description).slice(0, 5000);
    if (b.priority !== undefined)    patch.priority = b.priority;
    if (b.category !== undefined)    patch.category = b.category;
    if (b.status !== undefined)      patch.status = b.status;
    if (isAdmin(req) && b.assigneeId !== undefined) patch.assigneeId = b.assigneeId || null;

    res.json(await Ticket.update(t.id, patch, req.user.username));
  } catch (e) { next(e); }
};

// POST /api/tickets/:id/close
exports.close = async (req, res, next) => {
  try {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    if (!canAccess(req, t)) return res.status(403).json({ error: 'Forbidden' });
    res.json(await Ticket.update(t.id, { status: 'closed' }, req.user.username));
  } catch (e) { next(e); }
};

// DELETE /api/tickets/:id  — admin only
exports.remove = async (req, res, next) => {
  try {
    const t = await Ticket.findById(req.params.id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    await Ticket.remove(t.id);
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};
