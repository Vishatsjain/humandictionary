import { Worker } from 'bullmq';
import redisConfig from '../config/redis.js';
import Post from '../models/Post.js';
import Story from '../models/Story.js';
import SearchService from '../services/search.service.js';
import MediaService from '../services/media.service.js';

/**
 * Cleanup Worker - Delete old data based on retention policy
 */
export const cleanupWorker = new Worker(
  'cleanup',
  async (job) => {
    const { userId, retentionDays } = job.data;

    console.log(`Running cleanup for user ${userId}, retention: ${retentionDays} days`);

    if (retentionDays === 0) {
      return { success: true, message: 'Retention disabled, skipping cleanup' };
    }

    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      // Find old posts
      const oldPosts = await Post.find({
        userId,
        timestamp: { $lt: cutoffDate },
      });

      let postsDeleted = 0;
      let storiesDeleted = 0;

      // Delete old posts
      for (const post of oldPosts) {
        // Delete from search index
        await SearchService.deletePost(post._id.toString());

        // Delete media if stored locally
        if (post.thumbnailUrl && post.thumbnailUrl.startsWith('/uploads/')) {
          const filename = post.thumbnailUrl.replace('/uploads/', '');
          await MediaService.deleteMedia(filename).catch(console.error);
        }

        // Delete from database
        await Post.findByIdAndDelete(post._id);
        postsDeleted++;
      }

      // Find old stories
      const oldStories = await Story.find({
        userId,
        timestamp: { $lt: cutoffDate },
      });

      // Delete old stories
      for (const story of oldStories) {
        await SearchService.deleteStory(story._id.toString());

        if (story.thumbnailUrl && story.thumbnailUrl.startsWith('/uploads/')) {
          const filename = story.thumbnailUrl.replace('/uploads/', '');
          await MediaService.deleteMedia(filename).catch(console.error);
        }

        await Story.findByIdAndDelete(story._id);
        storiesDeleted++;
      }

      console.log(`Cleanup completed: ${postsDeleted} posts, ${storiesDeleted} stories deleted`);

      return {
        success: true,
        postsDeleted,
        storiesDeleted,
      };
    } catch (error) {
      console.error('Cleanup failed:', error);
      throw error;
    }
  },
  {
    connection: redisConfig,
    concurrency: 1,
  }
);

cleanupWorker.on('completed', (job) => {
  console.log(`Cleanup job ${job.id} completed`);
});

cleanupWorker.on('failed', (job, err) => {
  console.error(`Cleanup job ${job.id} failed:`, err.message);
});

export default cleanupWorker;
