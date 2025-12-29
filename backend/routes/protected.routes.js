import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes in this file require authentication
router.use(authenticate);

/**
 * GET /api/protected/me
 * Example protected route - returns current user info
 * Demonstrates that user identity comes ONLY from server-verified JWT and database
 */
router.get('/me', (req, res) => {
  // req.user is populated by authenticate middleware
  // Contains: userId, organizationId, role (from database via JWT)
  res.json({
    message: 'Authenticated user',
    user: req.user, // NEVER trust frontend - this comes from database
  });
});

export default router;

