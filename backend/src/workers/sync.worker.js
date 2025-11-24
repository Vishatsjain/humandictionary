import { Worker } from 'bullmq';
import redisConfig from '../config/redis.js';
import InstagramService from '../services/instagram.service.js';
import VisionService from '../services/vision.service.js';
import AutoTaggingService from '../services/tagging.service.js';
import SearchService from '../services/search.service.js';
import MediaService from '../services/media.service.js';
import Post from '../models/Post.js';
import Story from '../models/Story.js';
import InstagramAccount from '../models/InstagramAccount.js';
import SyncJob from '../models/SyncJob.js';
import { decrypt } from '../utils/crypto.js';

/**
 * Sync Worker - Fetches posts and stories from Instagram
 */
export const syncWorker = new Worker(
  'sync',
  async (job) => {
    const { userId, accountId, jobType } = job.data;

    console.log(`Starting sync job for account ${accountId}`);

    // Create sync job record
    const syncJob = await SyncJob.create({
      userId,
      accountId,
      jobType,
      status: 'running',
      startedAt: new Date(),
    });

    try {
      // Get account and decrypt token
      const account = await InstagramAccount.findById(accountId);
      if (!account) {
        throw new Error('Account not found');
      }

      const accessToken = decrypt(account.encryptedAccessToken);
      const igService = new InstagramService(accessToken);

      // Fetch posts
      const posts = await igService.getAllUserMedia(account.igUserId, 100);
      
      let postsNew = 0;
      let postsUpdated = 0;

      for (const igPost of posts) {
        const existing = await Post.findOne({ igPostId: igPost.id });

        const postData = {
          userId,
          accountId,
          igPostId: igPost.id,
          username: account.username,
          mediaType: igPost.media_type,
          mediaUrl: igPost.media_url,
          thumbnailUrl: igPost.thumbnail_url || igPost.media_url,
          permalink: igPost.permalink,
          caption: igPost.caption || '',
          timestamp: new Date(igPost.timestamp),
          likeCount: igPost.like_count || 0,
          commentsCount: igPost.comments_count || 0,
          children: igPost.children?.data || [],
        };

        if (existing) {
          await Post.findByIdAndUpdate(existing._id, postData);
          postsUpdated++;
        } else {
          const newPost = await Post.create(postData);
          postsNew++;
          
          // Queue for processing
          await job.queue.add('process-media', {
            itemType: 'post',
            itemId: newPost._id.toString(),
            userId,
          });
        }

        await job.updateProgress(((postsNew + postsUpdated) / posts.length) * 100);
      }

      // Fetch stories
      let storiesNew = 0;
      let storiesUpdated = 0;

      try {
        const stories = await igService.getUserStories(account.igUserId);
        
        for (const igStory of stories.data || []) {
          const existing = await Story.findOne({ igStoryId: igStory.id });

          const storyData = {
            userId,
            accountId,
            igStoryId: igStory.id,
            username: account.username,
            mediaType: igStory.media_type,
            mediaUrl: igStory.media_url,
            thumbnailUrl: igStory.thumbnail_url || igStory.media_url,
            timestamp: new Date(igStory.timestamp),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          };

          if (existing) {
            await Story.findByIdAndUpdate(existing._id, storyData);
            storiesUpdated++;
          } else {
            const newStory = await Story.create(storyData);
            storiesNew++;
            
            // Queue for processing
            await job.queue.add('process-media', {
              itemType: 'story',
              itemId: newStory._id.toString(),
              userId,
            });
          }
        }
      } catch (error) {
        console.warn('Story sync failed (might not have permission):', error.message);
      }

      // Update account
      await InstagramAccount.findByIdAndUpdate(accountId, {
        lastSyncAt: new Date(),
        lastSyncStatus: 'success',
        totalPostsSynced: postsNew + postsUpdated,
        totalStoriesSynced: storiesNew + storiesUpdated,
      });

      // Update sync job
      await SyncJob.findByIdAndUpdate(syncJob._id, {
        status: 'completed',
        completedAt: new Date(),
        stats: {
          postsFound: posts.length,
          postsNew,
          postsUpdated,
          storiesFound: storiesNew + storiesUpdated,
          storiesNew,
          storiesUpdated,
          errors: 0,
        },
      });

      return {
        success: true,
        postsNew,
        postsUpdated,
        storiesNew,
        storiesUpdated,
      };
    } catch (error) {
      console.error('Sync job failed:', error);

      await SyncJob.findByIdAndUpdate(syncJob._id, {
        status: 'failed',
        completedAt: new Date(),
        error: error.message,
        errorDetails: error.stack,
      });

      throw error;
    }
  },
  {
    connection: redisConfig,
    concurrency: 2,
  }
);

syncWorker.on('completed', (job) => {
  console.log(`Sync job ${job.id} completed`);
});

syncWorker.on('failed', (job, err) => {
  console.error(`Sync job ${job.id} failed:`, err.message);
});

export default syncWorker;
