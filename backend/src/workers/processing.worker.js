import { Worker } from 'bullmq';
import redisConfig from '../config/redis.js';
import VisionService from '../services/vision.service.js';
import AutoTaggingService from '../services/tagging.service.js';
import Post from '../models/Post.js';
import Story from '../models/Story.js';
import { addIndexingJob } from '../queues/index.js';

/**
 * Processing Worker - OCR, label detection, auto-tagging
 */
export const processingWorker = new Worker(
  'processing',
  async (job) => {
    const { itemType, itemId, userId } = job.data;

    console.log(`Processing ${itemType} ${itemId}`);

    try {
      const Model = itemType === 'post' ? Post : Story;
      const item = await Model.findById(itemId);

      if (!item) {
        throw new Error(`${itemType} not found`);
      }

      // Update status
      item.processingStatus = 'processing';
      await item.save();

      // Analyze image with Vision API
      const mediaUrl = item.thumbnailUrl || item.mediaUrl;
      
      if (mediaUrl) {
        await job.updateProgress(10);
        
        const analysis = await VisionService.analyzeImage(mediaUrl);
        
        await job.updateProgress(50);

        // Update with Vision API results
        item.ocrText = analysis.text;
        item.detectedLabels = analysis.labels;
        item.detectedObjects = analysis.objects;
        item.dominantColors = analysis.colors;

        // Auto-tag based on all available data
        const caption = itemType === 'post' ? item.caption : '';
        const taggingResult = await AutoTaggingService.tagContent({
          caption,
          ocrText: analysis.text,
          detectedLabels: analysis.labels,
          detectedObjects: analysis.objects,
        });

        await job.updateProgress(80);

        item.tags = taggingResult.tags;
        item.categories = taggingResult.categories;
        item.tagConfidence = taggingResult.tagConfidence;
        item.processingStatus = 'completed';
        item.processingError = null;

        await item.save();

        await job.updateProgress(90);

        // Queue for indexing
        await addIndexingJob(itemType, itemId);

        await job.updateProgress(100);

        return {
          success: true,
          tags: taggingResult.tags.length,
          categories: taggingResult.categories.length,
        };
      } else {
        item.processingStatus = 'completed';
        item.processingError = 'No media URL available';
        await item.save();

        return { success: false, reason: 'No media URL' };
      }
    } catch (error) {
      console.error(`Processing failed for ${itemType} ${itemId}:`, error);

      const Model = itemType === 'post' ? Post : Story;
      await Model.findByIdAndUpdate(itemId, {
        processingStatus: 'failed',
        processingError: error.message,
      });

      throw error;
    }
  },
  {
    connection: redisConfig,
    concurrency: 5,
  }
);

processingWorker.on('completed', (job) => {
  console.log(`Processing job ${job.id} completed`);
});

processingWorker.on('failed', (job, err) => {
  console.error(`Processing job ${job.id} failed:`, err.message);
});

export default processingWorker;
