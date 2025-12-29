import jwt from 'jsonwebtoken';

/**
 * Generate JWT token with user identity (userId, organizationId, role)
 * NEVER trust frontend - these values come ONLY from database
 */
export const generateToken = (payload) => {
  const { userId, organizationId, role } = payload;
  
  if (!userId || !organizationId || !role) {
    throw new Error('Missing required token payload fields');
  }

  return jwt.sign(
    { userId, organizationId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Verify and decode JWT token
 * Returns decoded payload with userId, organizationId, role
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Extract token from Authorization header
 */
export const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
};

