import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { HttpError } from '../utils.js';

const session = (user) => ({
  token: jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user,
});

export async function register({ name, email, password } = {}) {
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must be 8 to 72 characters');
  }
  // role is never taken from the request
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  return session(user);
}

export async function login({ email, password } = {}) {
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  return session(user);
}
