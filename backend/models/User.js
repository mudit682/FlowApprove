import mongoose from 'mongoose';

// Role enum - STRICT validation
const RoleEnum = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  DEPARTMENT_HEAD: 'DEPARTMENT_HEAD',
  TEAM_MEMBER: 'TEAM_MEMBER',
  CLIENT: 'CLIENT',
};

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: function () {
        // Required only if not using OAuth (no googleId)
        return !this.googleId;
      },
      select: false, // Never return passwordHash in queries by default
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple null values
      index: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'organizationId is required'],
      index: true, // Index for multi-tenant queries
    },
    role: {
      type: String,
      enum: {
        values: Object.values(RoleEnum),
        message: 'Role must be one of: SUPER_ADMIN, ADMIN, DEPARTMENT_HEAD, TEAM_MEMBER, CLIENT',
      },
      required: [true, 'Role is required'],
      default: RoleEnum.ADMIN,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    collection: 'users',
  }
);

// Compound index on (organizationId, email) - REQUIRED
// This ensures efficient queries and enforces uniqueness per organization
userSchema.index({ organizationId: 1, email: 1 }, { unique: true });


// Index on role for role-based queries
userSchema.index({ role: 1 });

// Compound index on (organizationId, role) for efficient filtered queries
userSchema.index({ organizationId: 1, role: 1 });

// Pre-save validation: Ensure organizationId exists
userSchema.pre('save', async function (next) {
  if (!this.organizationId) {
    return next(new Error('User cannot be saved without organizationId'));
  }
  // Ensure user has either passwordHash or googleId
  if (!this.passwordHash && !this.googleId) {
    return next(new Error('User must have either passwordHash or googleId'));
  }
  next();
});

// Pre-save validation: Ensure organizationId is a valid ObjectId
userSchema.pre('save', function (next) {
  if (!mongoose.Types.ObjectId.isValid(this.organizationId)) {
    return next(new Error('organizationId must be a valid ObjectId'));
  }
  next();
});

const User = mongoose.model('User', userSchema);

export default User;
export { RoleEnum };

