const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const User = require('../models/User');
const { SECRET } = require('../middleware/auth');

const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signToken(u) {
  return jwt.sign({ id: u.id, username: u.username, role: u.role }, SECRET, { expiresIn: EXPIRES_IN });
}

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { username, password, email = '', fullName = '', securityQuestion, securityAnswer } = req.body;
    if (await User.findByUsername(username)) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    const user = await User.create({
      id: uuid(),
      username,
      email,
      fullName,
      role: 'user',
      passwordHash: await bcrypt.hash(password, 10),
      securityQuestion,
      securityAnswerHash: await bcrypt.hash(String(securityAnswer).toLowerCase().trim(), 10),
    });
    res.status(201).json({ message: 'Account created', user });
  } catch (e) { next(e); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const u = await User.findByUsername(username);
    if (!u || !(await bcrypt.compare(password, u.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const publicUser = await User.publicById(u.id);
    res.json({ token: signToken(publicUser), user: publicUser });
  } catch (e) { next(e); }
};

// POST /api/auth/forgot/question
exports.forgotQuestion = async (req, res, next) => {
  try {
    const u = await User.findByUsername(req.body.username);
    if (!u) return res.status(404).json({ error: 'User not found' });
    res.json({ securityQuestion: u.security_question });
  } catch (e) { next(e); }
};

// POST /api/auth/forgot/reset
exports.forgotReset = async (req, res, next) => {
  try {
    const { username, securityAnswer, newPassword } = req.body;
    const u = await User.findByUsername(username);
    if (!u) return res.status(404).json({ error: 'User not found' });
    const ok = await bcrypt.compare(
      String(securityAnswer).toLowerCase().trim(),
      u.security_answer_hash,
    );
    if (!ok) return res.status(401).json({ error: 'Incorrect security answer' });
    await User.updatePassword(u.id, await bcrypt.hash(newPassword, 10));
    res.json({ message: 'Password updated. You can log in now.' });
  } catch (e) { next(e); }
};
