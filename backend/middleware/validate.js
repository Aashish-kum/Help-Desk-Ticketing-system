// Collects express-validator errors into a single 400 response.
const { validationResult } = require('express-validator');

module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({
    error: 'Validation failed',
    details: errors.array().map(e => ({ field: e.path, message: e.msg })),
  });
};
