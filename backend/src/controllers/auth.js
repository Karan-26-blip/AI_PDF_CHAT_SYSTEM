import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config.js';
import { User } from '../models/index.js';
import { fail } from '../middleware/index.js';

const session = user => ({
  token: jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: '7d' }),
  user: { id: user._id, name: user.name, email: user.email }
});

export async function register(req, res) {
  const { name, email, password } = req.body || {};
  if (![name, email, password].every(v => typeof v === 'string' && v.trim()) || password.length < 8)
    throw fail(400, 'Name, email and a password of 8+ characters are required');
  if (await User.exists({ email: email.toLowerCase() })) throw fail(409, 'Email already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') throw fail(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw fail(401, 'Wrong email or password');
  res.json(session(user));
}

export async function profile(req, res) {
  res.json(await User.findById(req.userId));
}
