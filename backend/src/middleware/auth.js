import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { HttpError } from '../utils.js';

export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Session expired, please log in again');
  }
  // read the user each time so a deleted or demoted account loses access at once
  req.user = await User.findById(payload.sub);
  if (!req.user) throw new HttpError(401, 'Please log in');
  next();
}

export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) throw new HttpError(403, `Only a ${role} can do this`);
  next();
};
