import authController from '../controllers/auth.controller.js';
import { authenticate } from '../utils/jwt.js';

export default async function authRoutes(fastify) {
  // Public routes
  fastify.post('/register', authController.register);
  fastify.post('/login', authController.login);

  // Protected routes
  fastify.get('/profile', { preHandler: authenticate }, authController.getProfile);
  fastify.put('/profile', { preHandler: authenticate }, authController.updateProfile);
  fastify.put('/settings', { preHandler: authenticate }, authController.updateSettings);
}
