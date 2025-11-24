import authRoutes from './auth.routes.js';
import instagramRoutes from './instagram.routes.js';
import postsRoutes from './posts.routes.js';
import searchRoutes from './search.routes.js';

export default async function routes(fastify) {
  // Health check
  fastify.get('/health', async (request, reply) => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });

  // API routes
  fastify.register(authRoutes, { prefix: '/api/auth' });
  fastify.register(instagramRoutes, { prefix: '/api/instagram' });
  fastify.register(postsRoutes, { prefix: '/api' });
  fastify.register(searchRoutes, { prefix: '/api/search' });
}
