import searchController from '../controllers/search.controller.js';
import { authenticate } from '../utils/jwt.js';

export default async function searchRoutes(fastify) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  fastify.get('/posts', searchController.searchPosts);
  fastify.get('/stories', searchController.searchStories);
  fastify.get('/all', searchController.searchAll);
  fastify.get('/tags', searchController.getPopularTags);
  
  // Chat-based natural language query
  fastify.post('/chat', searchController.chatQuery);
}
