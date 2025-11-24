import { Queue } from 'bullmq';
import redisConfig from '../config/redis.js';

/**
 * Job Queues
 */
export const syncQueue = new Queue('sync', {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
      age: 24 * 3600, // 24 hours
    },
    removeOnFail: {
      count: 500,
    },
  },
});

export const processingQueue = new Queue('processing', {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: {
      count: 1000,
      age: 7 * 24 * 3600, // 7 days
    },
  },
});

export const indexingQueue = new Queue('indexing', {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'fixed',
      delay: 500,
    },
    removeOnComplete: true,
  },
});

export const cleanupQueue = new Queue('cleanup', {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: true,
  },
});

/**
 * Queue Management
 */
export const addSyncJob = async (userId, accountId, jobType = 'manual') => {
  return await syncQueue.add(
    'sync-instagram',
    {
      userId,
      accountId,
      jobType,
    },
    {
      jobId: `sync-${accountId}-${Date.now()}`,
      priority: jobType === 'manual' ? 1 : 5,
    }
  );
};

export const addProcessingJob = async (itemType, itemId, userId) => {
  return await processingQueue.add(
    'process-media',
    {
      itemType, // 'post' or 'story'
      itemId,
      userId,
    },
    {
      jobId: `process-${itemType}-${itemId}`,
    }
  );
};

export const addIndexingJob = async (itemType, itemId) => {
  return await indexingQueue.add(
    'index-item',
    {
      itemType,
      itemId,
    },
    {
      jobId: `index-${itemType}-${itemId}`,
    }
  );
};

export const addCleanupJob = async (userId, retentionDays) => {
  return await cleanupQueue.add(
    'cleanup-old-data',
    {
      userId,
      retentionDays,
    },
    {
      jobId: `cleanup-${userId}-${Date.now()}`,
    }
  );
};

/**
 * Get queue stats
 */
export const getQueueStats = async () => {
  const queues = { syncQueue, processingQueue, indexingQueue, cleanupQueue };
  const stats = {};

  for (const [name, queue] of Object.entries(queues)) {
    const [waiting, active, completed, failed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
    ]);

    stats[name] = { waiting, active, completed, failed };
  }

  return stats;
};

/**
 * Clean all queues
 */
export const cleanAllQueues = async () => {
  await Promise.all([
    syncQueue.drain(),
    processingQueue.drain(),
    indexingQueue.drain(),
    cleanupQueue.drain(),
  ]);
};

export default {
  syncQueue,
  processingQueue,
  indexingQueue,
  cleanupQueue,
  addSyncJob,
  addProcessingJob,
  addIndexingJob,
  addCleanupJob,
  getQueueStats,
  cleanAllQueues,
};
