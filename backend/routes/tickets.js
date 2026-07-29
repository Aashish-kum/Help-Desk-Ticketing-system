const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { auth, requireRole } = require('../middleware/auth');
const c = require('../controllers/ticketController');

const STATUSES = ['open', 'in-progress', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

router.use(auth);

router.get('/', c.list);
router.get('/stats', c.stats);
router.get('/track/:id', c.get);
router.get('/:id', c.get);

router.post('/', [
  body('title').isString().trim().isLength({ min: 3, max: 200 }),
  body('description').isString().trim().isLength({ min: 3, max: 5000 }),
  body('priority').optional().isIn(PRIORITIES),
  body('category').optional().isString().isLength({ max: 50 }),
  validate,
], c.create);

router.put('/:id', [
  body('title').optional().isString().trim().isLength({ min: 3, max: 200 }),
  body('description').optional().isString().trim().isLength({ min: 3, max: 5000 }),
  body('priority').optional().isIn(PRIORITIES),
  body('category').optional().isString().isLength({ max: 50 }),
  body('status').optional().isIn(STATUSES),
  body('assigneeId').optional({ nullable: true }),
  validate,
], c.update);

router.post('/:id/close', c.close);

// Only admin may hard-delete
router.delete('/:id', requireRole('admin'), c.remove);

module.exports = router;
