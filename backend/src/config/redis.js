import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

export const createRedisConnection = () => {
  const connection = new Redis(redisConfig);

  connection.on('connect', () => {
    console.log('Redis connected');
  });

  connection.on('error', (err) => {
    console.error('Redis connection error:', err);
  });

  return connection;
};

export default redisConfig;
