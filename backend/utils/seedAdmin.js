// Seed a default admin from env vars on first boot.
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const User = require('../models/User');

module.exports = async function seedAdmin() {
  const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_EMAIL } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) return;
  if (await User.findByUsername(ADMIN_USERNAME)) return;

  await User.create({
    id: uuid(),
    username: ADMIN_USERNAME,
    email: ADMIN_EMAIL || '',
    fullName: 'Administrator',
    role: 'admin',
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    securityQuestion: 'Default admin seed?',
    securityAnswerHash: await bcrypt.hash('admin', 10),
  });
  // eslint-disable-next-line no-console
  console.log(`[seed] admin user "${ADMIN_USERNAME}" created`);
};
