import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protects private routes by verifying the Bearer JWT in the Authorization header.
 * Attaches the authenticated user (without password) to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check that Authorization header exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Missing Bearer token.',
      });
    }

    // 2. Extract the token string after "Bearer "
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Token not provided.',
      });
    }

    // 3. Verify token signature and expiry using JWT_SECRET from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user in MongoDB and exclude the password hash
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. User no longer exists.',
      });
    }

    // 5. Attach safe user object to request and continue to controller
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({
      success: false,
      message:
        error.name === 'TokenExpiredError'
          ? 'Session expired. Please log in again.'
          : 'Not authorized. Invalid token.',
    });
  }
};

export default protect;
