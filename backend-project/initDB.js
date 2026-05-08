/**
 * Seeds the default admin user.
 * Usage: node initDB.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB.');

  const exists = await User.findOne({ username: 'admin' });
  if (!exists) {
    const hash = await bcrypt.hash('Admin@1234', 12);
    await User.create({ username: 'admin', passwordHash: hash });
    console.log('Admin user created — username: admin | password: Admin@1234');
  } else {
    console.log('Admin user already exists.');
  }

  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
