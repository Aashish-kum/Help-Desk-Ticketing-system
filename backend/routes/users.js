const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { auth, requireRole } = require('../middleware/auth');
const c = require('../controllers/userController');

router.get('/me', auth, c.me);
router.put('/me', auth, [
  body('email').optional({ checkFalsy: true }).isEmail(),
  body('fullName').optional().isString().isLength({ max: 100 }),
  body('newPassword').optional().isString().isLength({ min: 6, max: 128 }),
  validate,
], c.updateMe);

// Admin-only user management
router.get('/', auth, requireRole('admin'), c.list);
router.put('/:id/role', auth, requireRole('admin'), c.setRole);

module.exports = router;
