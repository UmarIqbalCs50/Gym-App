// Run once to create your admin login: npm run seed-admin
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Admin } = require('./models/models');

const EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@yourgym.com';
const PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'change-this-password';

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const existing = await Admin.findOne({ email: EMAIL.toLowerCase() });
  if (existing) {
    console.log('Admin already exists:', EMAIL);
    process.exit(0);
  }
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  await Admin.create({ email: EMAIL.toLowerCase(), passwordHash });
  console.log('Admin created:', EMAIL);
  process.exit(0);
}

run();
