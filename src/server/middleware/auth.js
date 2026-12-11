import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../lib/jwtConfig.js';

const verifyToken = (req, res, next) => {
  let token = req.cookies?.token || req.headers.authorization;

  if (token && token.startsWith('Bearer ')) {
    token = token.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Token verification error:', error.message);
    res.status(401).json({ message: 'Invalid token' });
  }
};

export { verifyToken };
