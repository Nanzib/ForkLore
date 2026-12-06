// requireAuth: verifies Bearer JWT, sets req.user.id
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  // Real auth: valid Bearer token
  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: payload.sub };
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }

  // TEMPORARY dev fallback: remove once the client sends tokens
  if (process.env.DEV_AUTH === 'true') {
    const user = await User.findOne({ username: 'carlos_a' });
    if (!user) {
      return res.status(401).json({ message: 'Run the seed script first' });
    }
    req.user = { id: user.id };
    return next();
  }

  return res.status(401).json({ message: 'Log in required' });
}