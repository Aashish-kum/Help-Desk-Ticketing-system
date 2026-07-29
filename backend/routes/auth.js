const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const c = require('../controllers/authController');

router.post('/register', [
  body('username').isString().trim().isLength({ min: 3, max: 32 })
    .withMessage('username must be 3-32 chars')
    .matches(/^[a-zA-Z0-9_.-]+$/).withMessage('invalid username characters'),
  body('password').isString().isLength({ min: 6, max: 128 })
    .withMessage('password must be >= 6 chars'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('invalid email'),
  body('fullName').optional().isString().isLength({ max: 100 }),
  body('securityQuestion').isString().isLength({ min: 3, max: 200 }),
  body('securityAnswer').isString().isLength({ min: 1, max: 200 }),
  validate,
], c.register);

router.post('/login', [
  body('username').isString().notEmpty(),
  body('password').isString().notEmpty(),
  validate,
], c.login);

router.post('/forgot/question', [
  body('username').isString().notEmpty(),
  validate,
], c.forgotQuestion);

router.post('/forgot/reset', [
  body('username').isString().notEmpty(),
  body('securityAnswer').isString().notEmpty(),
  body('newPassword').isString().isLength({ min: 6, max: 128 }),
  validate,
], c.forgotReset);

module.exports = router;
