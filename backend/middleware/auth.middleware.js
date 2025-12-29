import { verifyToken, extractTokenFromHeader } from '../utils/jwt.js';
import { getUserById } from '../services/auth.service.js';

/**
 * Authentication middleware
 * Extracts and validates JWT, verifies user exists in database
 * Attaches user identity to request (userId, organizationId, role)
 * NEVER trust frontend - user identity comes ONLY from verified JWT and database
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Verify token and extract user identity
    const decoded = verifyToken(token);

    // FETCH user from database - NEVER trust the token's payload for role/org
    const user = await getUserById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // STRICT VALIDATION: Organization ID is required
    if (!user.organizationId) {
      console.error(`Security alert: User ${user.id} has no organizationId`);
      return res.status(403).json({ error: 'User not associated with an organization' });
    }

    // Attach trusted identity to request
    req.user = {
      userId: user.id,
      organizationId: user.organizationId,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
};

/**
 * Optional: Role-based authorization middleware
 * Use after authenticate() to check specific roles
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Role comes from database (via authenticate middleware)
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

