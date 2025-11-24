import { Worker } from 'bullmq';
import redisConfig from '../config/redis.js';
import SearchService from '../services/search.service.js';
import Post from '../models/Post.js';
import Story from '../models/Story.js';

/**
 * Indexing Worker - Index content in Meilisearch
 */
export const indexingWorker = new Worker(
  'indexing',
  async (job) => {
    const { itemType, itemId } = job.data;

    console.log(`Indexing ${itemType} ${itemId}`);

    try {
      const Model = itemType === 'post' ? Post : Story;
      const item = await Model.findById(itemId);

      if (!item) {
        throw new Error(`${itemType} not found`);
      }

      // Index in Meilisearch
      if (itemType === 'post') {
        await SearchService.indexPost(item);
      } else {
        await SearchService.indexStory(item);
      }

      // Update indexed timestamp
      item.indexedAt = new Date();
      await item.save();

      return { success: true };
    } catch (error) {
      console.error(`Indexing failed for ${itemType} ${itemId}:`, error);
      throw error;
    }
  },
  {
    connection: redisConfig,
    concurrency: 10,
  }
);

indexingWorker.on('completed', (job) => {
  console.log(`Indexing job ${job.id} completed`);
});

indexingWorker.on('failed', (job, err) => {
  console.error(`Indexing job ${job.id} failed:`, err.message);
});

export default indexingWorker;
