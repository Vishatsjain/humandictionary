import mongoose from 'mongoose';

const syncJobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InstagramAccount',
      required: true,
      index: true,
    },
    jobType: {
      type: String,
      enum: ['manual', 'scheduled', 'initial'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    stats: {
      postsFound: { type: Number, default: 0 },
      postsNew: { type: Number, default: 0 },
      postsUpdated: { type: Number, default: 0 },
      storiesFound: { type: Number, default: 0 },
      storiesNew: { type: Number, default: 0 },
      storiesUpdated: { type: Number, default: 0 },
      errors: { type: Number, default: 0 },
    },
    error: {
      type: String,
    },
    errorDetails: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

syncJobSchema.index({ userId: 1, createdAt: -1 });
syncJobSchema.index({ accountId: 1, createdAt: -1 });
syncJobSchema.index({ status: 1, createdAt: -1 });

const SyncJob = mongoose.model('SyncJob', syncJobSchema);

export default SyncJob;
