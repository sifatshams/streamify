import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

// validate jwt configuration
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not configured');
}

// authenticate user
export const protectedRoute = async (req, res, next) => {
  try {
    // get token from cookie or authorization header
    const authHeader = req.headers.authorization;

    const bearerToken = authHeader?.match(/^Bearer\s+(.+)$/i)?.[1];

    const token = req.cookies?.jwt || bearerToken;

    // check token existence
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please login first.',
      });
    }

    // verify jwt token
    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET, {
        algorithms: ['HS256'],
      });
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
          success: false,
          message: 'Session expired. Please login again.',
        });
      }

      if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.NotBeforeError
      ) {
        return res.status(401).json({
          success: false,
          message: 'Invalid authentication token.',
        });
      }

      throw error;
    }

    // validate token payload
    if (
      typeof decoded !== 'object' ||
      !decoded ||
      typeof decoded.userId !== 'string'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    // find authenticated user
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found. Please login again.',
      });
    }

    // attach user to request
    req.user = user;

    // continue to next middleware or controller
    next();
  } catch (error) {
    console.error('Protected route error:', error);
    next(error);
  }
};
