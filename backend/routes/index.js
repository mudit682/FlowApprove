import express from 'express';
import authRoutes from './auth.routes.js';
import oauthRoutes from './oauth.routes.js';
import adminRoutes from './admin.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/auth', oauthRoutes);
router.use('/admin', adminRoutes);

export default router;

