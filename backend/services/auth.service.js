import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { RoleEnum } from '../models/User.js';

/**
 * Signup: Create Organization + User with ADMIN role
 * Returns JWT token with userId, organizationId, role (from database)
 */
export const signup = async (email, password) => {
  // Check if email already exists (case-insensitive)
  const existingUser = await User.findOne({
    email: email.toLowerCase().trim()
  });

  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  try {
    // 1. Create Organization
    // Note: Transactions removed for compatibility with standalone MongoDB (local dev)
    const organization = await Organization.create({});
    const orgId = organization._id;

    // 2. Create User linked to Organization with ADMIN role
    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      organizationId: orgId,
      role: RoleEnum.ADMIN, // Default role for signup
    });

    const createdUser = user;

    // Generate JWT with user identity from database (server-side only)
    const token = generateToken({
      userId: createdUser._id.toString(),
      organizationId: createdUser.organizationId.toString(),
      role: createdUser.role,
    });

    return {
      token,
      user: {
        id: createdUser._id.toString(),
        email: createdUser.email,
        role: createdUser.role,
        organizationId: createdUser.organizationId.toString(),
      },
    };
  } catch (error) {
    // If user creation fails, we might leave an orphaned organization
    // In a real prod env with replica sets, transactions would prevent this.
    console.error('Signup error:', error);
    throw error;
  }
};

/**
 * Login: Validate credentials and return JWT
 * Returns JWT token with userId, organizationId, role (from database)
 */
export const login = async (email, password) => {
  // Find user by email (include passwordHash for verification)
  const user = await User.findOne({
    email: email.toLowerCase().trim()
  }).select('+passwordHash');

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Verify password
  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    throw new Error('Invalid email or password');
  }

  // Generate JWT with user identity from database (server-side only)
  // Role and organizationId come ONLY from database, never from client
  const token = generateToken({
    userId: user._id.toString(),
    organizationId: user.organizationId.toString(),
    role: user.role,
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      organizationId: user.organizationId.toString(),
    },
  };
};

/**
 * Get user by ID (for middleware/auth checks)
 * Fetches role and organizationId from database
 */
export const getUserById = async (userId) => {
  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    return null;
  }

  return {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    organizationId: user.organizationId.toString(),
  };
};

