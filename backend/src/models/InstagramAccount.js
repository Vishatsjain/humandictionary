import mongoose from 'mongoose';

const instagramAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    igUserId: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
    },
    accountType: {
      type: String,
      enum: ['BUSINESS', 'CREATOR', 'PERSONAL'],
      required: true,
    },
    profilePictureUrl: {
      type: String,
    },
    // Encrypted access token
    encryptedAccessToken: {
      type: String,
      required: true,
    },
    tokenExpiresAt: {
      type: Date,
    },
    // Long-lived token info
    isLongLivedToken: {
      type: Boolean,
      default: false,
    },
    // Sync metadata
    lastSyncAt: {
      type: Date,
    },
    lastSyncStatus: {
      type: String,
      enum: ['success', 'partial', 'failed', 'never'],
      default: 'never',
    },
    lastSyncError: {
      type: String,
    },
    totalPostsSynced: {
      type: Number,
      default: 0,
    },
    totalStoriesSynced: {
      type: Number,
      default: 0,
    },
    // Permissions granted
    permissions: [String],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user queries
instagramAccountSchema.index({ userId: 1, isActive: 1 });

const InstagramAccount = mongoose.model('InstagramAccount', instagramAccountSchema);

export default InstagramAccount;
