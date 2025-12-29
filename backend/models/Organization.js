import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    // MongoDB will auto-generate _id as ObjectId
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    collection: 'organizations',
  }
);

// Index for performance
organizationSchema.index({ createdAt: -1 });

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;

