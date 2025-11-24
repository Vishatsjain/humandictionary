import dotenv from 'dotenv';
import connectDB from './config/database.js';
import { createRedisConnection } from './config/redis.js';
import syncWorker from './workers/sync.worker.js';
import processingWorker from './workers/processing.worker.js';
import indexingWorker from './workers/indexing.worker.js';
import cleanupWorker from './workers/cleanup.worker.js';
import cron from 'node-cron';
import { addCleanupJob } from './queues/index.js';
import User from './models/User.js';

dotenv.config();

/**
 * Background Worker Process
 * Handles all async job processing
 */

const start = async () => {
  try {
    console.log('🔧 Starting IG Memory Bot Worker...\n');

    // Connect to MongoDB
    await connectDB();

    // Test Redis connection
    const redis = createRedisConnection();
    await redis.ping();
    console.log('Redis connected');

    console.log('\n✅ Workers started:');
    console.log('  - Sync Worker (concurrency: 2)');
    console.log('  - Processing Worker (concurrency: 5)');
    console.log('  - Indexing Worker (concurrency: 10)');
    console.log('  - Cleanup Worker (concurrency: 1)\n');

    // Schedule cleanup jobs if enabled
    if (process.env.ENABLE_SCHEDULED_SYNC === 'true') {
      console.log('⏰ Scheduled cleanup enabled');
      
      // Run cleanup daily at 2 AM
      cron.schedule('0 2 * * *', async () => {
        console.log('Running scheduled cleanup...');
        
        const users = await User.find({ 'settings.retentionDays': { $gt: 0 } });
        
        for (const user of users) {
          await addCleanupJob(user._id.toString(), user.settings.retentionDays);
        }
      });
    }

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down workers...`);
      
      await Promise.all([
        syncWorker.close(),
        processingWorker.close(),
        indexingWorker.close(),
        cleanupWorker.close(),
      ]);
      
      await redis.quit();
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start worker:', error);
    process.exit(1);
  }
};

start();
