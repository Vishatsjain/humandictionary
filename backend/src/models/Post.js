import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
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
    igPostId: {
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
      enum: ['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'],
      required: true,
    },
    mediaUrl: {
      type: String,
    },
    thumbnailUrl: {
      type: String,
    },
    permalink: {
      type: String,
    },
    caption: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Date,
      required: true,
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
      of: Number, // tag -> confidence score
    },
    // Categories
    categories: [
      {
        type: String,
        enum: ['trip', 'birthday', 'new_job', 'graduation', 'wedding', 'food', 'selfie', 'event', 'other'],
      },
    ],
    // Engagement metrics
    likeCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    // Processing status
    processingStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    processingError: {
      type: String,
    },
    // Carousel children (for albums)
    children: [
      {
        igMediaId: String,
        mediaType: String,
        mediaUrl: String,
        thumbnailUrl: String,
      },
    ],
    // Search index status
    indexedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
postSchema.index({ userId: 1, timestamp: -1 });
postSchema.index({ accountId: 1, timestamp: -1 });
postSchema.index({ tags: 1, userId: 1 });
postSchema.index({ categories: 1, userId: 1 });
postSchema.index({ processingStatus: 1, createdAt: 1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
