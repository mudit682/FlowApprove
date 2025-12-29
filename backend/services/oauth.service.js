import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { RoleEnum } from '../models/User.js';

/**
 * Handle Google OAuth authentication
 * On first login: Create Organization + User with ADMIN role
 * On repeat login: Fetch existing User
 * OAuth users MUST exist in MongoDB - no bypassing database
 */
export const handleGoogleOAuth = async (profile) => {
  const { id: googleId, emails, displayName } = profile;
  const email = emails && emails[0] ? emails[0].value : null;

  if (!email) {
    throw new Error('Email is required from Google OAuth');
  }

  // Check if user already exists by googleId
  let user = await User.findOne({ googleId });

  if (user) {
    // Repeat login: Fetch existing User
    // Ensure user still exists in database and has valid organizationId
    if (!user.organizationId) {
      throw new Error('User exists but has no organizationId');
    }

    // Generate JWT with user identity from database (server-side only)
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
      isNewUser: false,
    };
  }

  // First login: Create Organization + User with ADMIN role
  // Use MongoDB session (transaction) for atomicity
  const session = await Organization.startSession();
  session.startTransaction();

  try {
    // 1. Create Organization
    const organization = await Organization.create([{}], { session });
    const orgId = organization[0]._id;

    // 2. Create User linked to Organization with ADMIN role
    const newUser = await User.create([{
      email: email.toLowerCase().trim(),
      googleId,
      organizationId: orgId,
      role: RoleEnum.ADMIN, // Default role for first OAuth login
    }], { session });

    await session.commitTransaction();
    session.endSession();

    const createdUser = newUser[0];

    // Generate JWT with user identity from database (server-side only)
    // Role and organizationId come ONLY from database, never from client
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
      isNewUser: true,
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    // Handle duplicate email error (if email already exists from email/password signup)
    if (error.code === 11000) {
      throw new Error('Email already registered with different authentication method');
    }
    throw error;
  }
};

