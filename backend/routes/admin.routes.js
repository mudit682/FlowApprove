import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import User, { RoleEnum } from '../models/User.js';
import { withOrgContext } from '../utils/db-context.js';

const router = express.Router();

// Apply authentication to all admin routes
router.use(authenticate);

// Apply strict role-based authorization
// Only ADMIN and SUPER_ADMIN can access ANY route in this file
router.use(requireRole(RoleEnum.ADMIN, RoleEnum.SUPER_ADMIN));

/**
 * GET /api/admin/dashboard
 * Server-rendered admin dashboard
 */
router.get('/dashboard', (req, res) => {
    res.send(`
    <html>
      <head><title>Admin Dashboard</title></head>
      <body>
        <h1>Welcome, Admin</h1>
        <p>User ID: ${req.user.userId}</p>
        <p>Organization ID: ${req.user.organizationId}</p>
        <p>Role: ${req.user.role}</p>
      </body>
    </html>
  `);
});

/**
 * GET /api/admin/users
 * Lists all users in the admin's organization
 * STRICTLY scoped to req.user.organizationId
 */
export const getUsers = async (req, res) => {
    try {
        // SECURITY: Force usage of trusted organizationId via helper
        const context = withOrgContext(req);

        // Spread context into query - ensures organizationId is always present
        const users = await User.find({ ...context })
            .select('-passwordHash -__v') // Exclude sensitive data
            .sort({ createdAt: -1 });

        res.json({ users });
    } catch (error) {
        if (error.message === 'Security violation: Organization context missing') {
            return res.status(403).json({ error: 'Security violation: Organization context missing' });
        }
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

router.get('/users', getUsers);

export default router;
