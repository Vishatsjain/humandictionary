import InstagramAccount from '../models/InstagramAccount.js';
import InstagramService from '../services/instagram.service.js';
import { encrypt, decrypt } from '../utils/crypto.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { addSyncJob } from '../queues/index.js';

/**
 * Instagram Account Controller
 */

export const connectAccount = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { code } = request.body;

    // Exchange code for access token
    const tokenData = await InstagramService.exchangeCodeForToken(code);
    let accessToken = tokenData.access_token;

    // Convert to long-lived token (60 days)
    const longLivedData = await InstagramService.getLongLivedToken(accessToken);
    accessToken = longLivedData.access_token;
    const expiresIn = longLivedData.expires_in;

    // Get user profile
    const igService = new InstagramService(accessToken);
    const profile = await igService.getUserProfile();

    // Check if account already connected
    const existing = await InstagramAccount.findOne({ igUserId: profile.id });
    if (existing) {
      return reply.status(409).send(
        errorResponse('Account already connected', 'ACCOUNT_EXISTS')
      );
    }

    // Encrypt and store token
    const encryptedToken = encrypt(accessToken);

    const account = await InstagramAccount.create({
      userId,
      igUserId: profile.id,
      username: profile.username,
      accountType: profile.account_type,
      profilePictureUrl: profile.profile_picture_url,
      encryptedAccessToken: encryptedToken,
      tokenExpiresAt: new Date(Date.now() + expiresIn * 1000),
      isLongLivedToken: true,
      permissions: ['instagram_basic', 'instagram_content_publish'],
    });

    // Trigger initial sync
    await addSyncJob(userId, account._id.toString(), 'initial');

    return reply.status(201).send(
      successResponse(account, 'Account connected successfully')
    );
  } catch (error) {
    console.error('Connect account error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'CONNECTION_ERROR')
    );
  }
};

export const getAccounts = async (request, reply) => {
  try {
    const userId = request.user.userId;

    const accounts = await InstagramAccount.find({ userId, isActive: true });

    return reply.send(
      successResponse(accounts, 'Accounts retrieved successfully')
    );
  } catch (error) {
    console.error('Get accounts error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'FETCH_ERROR')
    );
  }
};

export const getAccount = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { accountId } = request.params;

    const account = await InstagramAccount.findOne({
      _id: accountId,
      userId,
    });

    if (!account) {
      return reply.status(404).send(
        errorResponse('Account not found', 'ACCOUNT_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(account, 'Account retrieved successfully')
    );
  } catch (error) {
    console.error('Get account error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'FETCH_ERROR')
    );
  }
};

export const disconnectAccount = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { accountId } = request.params;

    const account = await InstagramAccount.findOneAndUpdate(
      { _id: accountId, userId },
      { isActive: false },
      { new: true }
    );

    if (!account) {
      return reply.status(404).send(
        errorResponse('Account not found', 'ACCOUNT_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(account, 'Account disconnected successfully')
    );
  } catch (error) {
    console.error('Disconnect account error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'DISCONNECT_ERROR')
    );
  }
};

export const refreshToken = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { accountId } = request.params;

    const account = await InstagramAccount.findOne({ _id: accountId, userId });

    if (!account) {
      return reply.status(404).send(
        errorResponse('Account not found', 'ACCOUNT_NOT_FOUND')
      );
    }

    // Decrypt current token
    const currentToken = decrypt(account.encryptedAccessToken);

    // Refresh token
    const refreshData = await InstagramService.refreshToken(currentToken);
    const newToken = refreshData.access_token;
    const expiresIn = refreshData.expires_in;

    // Encrypt and update
    account.encryptedAccessToken = encrypt(newToken);
    account.tokenExpiresAt = new Date(Date.now() + expiresIn * 1000);
    await account.save();

    return reply.send(
      successResponse(account, 'Token refreshed successfully')
    );
  } catch (error) {
    console.error('Refresh token error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'REFRESH_ERROR')
    );
  }
};

export const syncAccount = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { accountId } = request.params;

    const account = await InstagramAccount.findOne({
      _id: accountId,
      userId,
      isActive: true,
    });

    if (!account) {
      return reply.status(404).send(
        errorResponse('Account not found', 'ACCOUNT_NOT_FOUND')
      );
    }

    // Add sync job
    const job = await addSyncJob(userId, accountId, 'manual');

    return reply.send(
      successResponse(
        { jobId: job.id, account },
        'Sync job started'
      )
    );
  } catch (error) {
    console.error('Sync account error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'SYNC_ERROR')
    );
  }
};

export default {
  connectAccount,
  getAccounts,
  getAccount,
  disconnectAccount,
  refreshToken,
  syncAccount,
};
