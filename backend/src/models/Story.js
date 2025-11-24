import mongoose from 'mongoose';

const storySchema = new mongoose.Schema(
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
    igStoryId: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
    },
    mediaType: {
      type: String,
      enum: ['IMAGE', 'VIDEO'],
      required: true,
    },
    mediaUrl: {
      type: String,
    },
    thumbnailUrl: {
      type: String,
    },
    timestamp: {
      type: Date,
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      index: true,
    },
    // OCR and Vision API results
    ocrText: {
      type: String,
      default: '',
    },
    detectedLabels: [
      {
        description: String,
        score: Number,
      },
    ],
    detectedObjects: [
      {
        name: String,
        score: Number,
      },
    ],
    dominantColors: [String],
    // Auto-generated tags
    tags: [
      {
        type: String,
        index: true,
      },
    ],
    tagConfidence: {
      type: Map,
      of: Number,
    },
    // Categories
    categories: [
      {
        type: String,
        enum: ['trip', 'birthday', 'new_job', 'graduation', 'wedding', 'food', 'selfie', 'event', 'other'],
      },
    ],
    // Processing status
    processingStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    processingError: {
      type: String,
    },
    // Search index status
    indexedAt: {
      type: Date,
    },
    // Story is ephemeral but we archive it
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes
storySchema.index({ userId: 1, timestamp: -1 });
storySchema.index({ accountId: 1, timestamp: -1 });
storySchema.index({ tags: 1, userId: 1 });
storySchema.index({ categories: 1, userId: 1 });
storySchema.index({ processingStatus: 1, createdAt: 1 });
storySchema.index({ expiresAt: 1, isArchived: 1 });

const Story = mongoose.model('Story', storySchema);

export default Story;
