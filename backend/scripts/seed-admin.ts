
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import User from '../src/models/user';

dotenv.config();
async function seed(){
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/slidegen');
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@localhost';
  const pass = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  const exists = await User.findOne({ email });
  if (exists) {
    console.log('admin exists');
    process.exit(0);
  }
  const hash = await bcrypt.hash(pass, 10);
  await User.create({ email, passwordHash: hash, role: 'admin', credits: 10000 });
  console.log('admin created:', email, 'password:', pass);
  process.exit(0);
}
seed();
