import postsController from '../controllers/posts.controller.js';
import { authenticate } from '../utils/jwt.js';

export default async function postsRoutes(fastify) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  // Stats - must come before :postId route
  fastify.get('/posts/stats', postsController.getStats);

  // Stories - must come before :postId route
  fastify.get('/posts/stories', postsController.getStories);

  // Posts
  fastify.get('/posts', postsController.getPosts);
  fastify.get('/posts/:postId', postsController.getPost);
  fastify.put('/posts/:postId', postsController.updatePost);
  fastify.delete('/posts/:postId', postsController.deletePost);
}
