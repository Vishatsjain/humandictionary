import instagramController from '../controllers/instagram.controller.js';
import { authenticate } from '../utils/jwt.js';

export default async function instagramRoutes(fastify) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  fastify.post('/connect', instagramController.connectAccount);
  fastify.get('/accounts', instagramController.getAccounts);
  fastify.get('/accounts/:accountId', instagramController.getAccount);
  fastify.delete('/accounts/:accountId', instagramController.disconnectAccount);
  fastify.post('/accounts/:accountId/refresh', instagramController.refreshToken);
  fastify.post('/accounts/:accountId/sync', instagramController.syncAccount);
}
