
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user';
const router = express.Router();

const signAccess = (user: any) => {
  return jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_ACCESS_TOKEN_SECRET || 'secret', { expiresIn: process.env.ACCESS_TOKEN_TTL || '15m' });
};

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ error: 'user exists' });
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash: hash, name });
  const token = signAccess(user);
  res.json({ user: { id: user._id, email: user.email, name: user.name }, accessToken: token });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = signAccess(user);
  res.json({ user: { id: user._id, email: user.email, name: user.name }, accessToken: token });
});

export { router as authRouter };
