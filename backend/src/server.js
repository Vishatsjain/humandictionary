import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import { initializeMeilisearch } from './config/meilisearch.js';
import MediaService from './services/media.service.js';
import routes from './routes/index.js';
import { errorHandler } from './utils/response.js';

dotenv.config();

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

/**
 * Create Fastify server
 */
const createServer = async () => {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // Register plugins
  await fastify.register(cors, {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  await fastify.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
    },
  });

  // Static file serving for uploads
  await fastify.register(fastifyStatic, {
    root: MediaService.LOCAL_STORAGE_DIR,
    prefix: '/uploads/',
  });

  // Register routes
  await fastify.register(routes);

  // Global error handler
  fastify.setErrorHandler(errorHandler);

  return fastify;
};

/**
 * Start server
 */
const start = async () => {
  try {
    console.log('🚀 Starting IG Memory Bot Backend...\n');

    // Connect to MongoDB
    await connectDB();

    // Initialize Meilisearch
    await initializeMeilisearch();

    // Initialize media storage
    await MediaService.initialize();

    // Create and start server
    const fastify = await createServer();
    
    await fastify.listen({ port: PORT, host: HOST });

    console.log(`\n✅ Server running at http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`📖 Environment: ${process.env.NODE_ENV || 'development'}\n`);

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      
      await fastify.close();
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

start();
