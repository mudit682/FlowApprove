import express from 'express';
import passport from '../config/passport.js';

const router = express.Router();

/**
 * GET /api/auth/google
 * Initiate Google OAuth flow
 */
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

/**
 * GET /api/auth/google/callback
 * Google OAuth callback
 * Creates or fetches user from MongoDB
 * Returns JWT with userId, organizationId, role (from database)
 */
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/auth/failure',
    session: false, // We use JWT, not sessions
  }),
  (req, res) => {
    try {
      // req.user is populated by passport strategy
      // Contains: user (userId, organizationId, role, email) and token (from database)
      const { token, user } = req.user;

      // Redirect to frontend with JWT token
      // Frontend should extract token from URL and store it
      // NOTE: Role and organizationId are in JWT, NOT passed in URL for security
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const redirectUrl = `${frontendUrl}/auth/callback?token=${token}`;

      res.redirect(redirectUrl);
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect('/auth/failure');
    }
  }
);

/**
 * GET /api/auth/google/callback/json
 * Alternative JSON response endpoint for OAuth callback
 * Useful for mobile apps or SPA redirects
 */
router.get(
  '/google/callback/json',
  passport.authenticate('google', {
    failureRedirect: '/auth/failure',
    session: false,
  }),
  (req, res) => {
    try {
      const { token, user } = req.user;

      // Return JWT and user data
      // Role and organizationId come from database (via JWT)
      res.json({
        message: 'Google OAuth successful',
        token,
        user: {
          id: user.userId,
          email: user.email,
          role: user.role, // From database
          organizationId: user.organizationId, // From database
        },
      });
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.status(500).json({ error: 'OAuth authentication failed' });
    }
  }
);

/**
 * GET /api/auth/failure
 * OAuth failure handler
 */
router.get('/failure', (req, res) => {
  res.status(401).json({ error: 'OAuth authentication failed' });
});

export default router;

