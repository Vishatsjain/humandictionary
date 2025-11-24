import Post from '../models/Post.js';
import Story from '../models/Story.js';
import InstagramAccount from '../models/InstagramAccount.js';
import SyncJob from '../models/SyncJob.js';
import { successResponse, errorResponse, paginationMeta } from '../utils/response.js';

/**
 * Posts Controller
 */

export const getPosts = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const {
      accountId,
      page = 1,
      limit = 20,
      sort = 'timestamp',
      order = 'desc',
    } = request.query;

    const query = { userId };
    
    if (accountId) {
      query.accountId = accountId;
    }

    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .sort({ [sort]: order === 'desc' ? -1 : 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    return reply.send(
      successResponse(
        posts,
        'Posts retrieved successfully',
        paginationMeta(page, limit, total)
      )
    );
  } catch (error) {
    console.error('Get posts error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'FETCH_ERROR')
    );
  }
};

export const getPost = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { postId } = request.params;

    const post = await Post.findOne({ _id: postId, userId });

    if (!post) {
      return reply.status(404).send(
        errorResponse('Post not found', 'POST_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(post, 'Post retrieved successfully')
    );
  } catch (error) {
    console.error('Get post error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'FETCH_ERROR')
    );
  }
};

export const updatePost = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { postId } = request.params;
    const updates = request.body;

    // Only allow updating certain fields
    const allowedUpdates = ['tags', 'categories'];
    const filteredUpdates = {};
    
    for (const key of allowedUpdates) {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    }

    const post = await Post.findOneAndUpdate(
      { _id: postId, userId },
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    );

    if (!post) {
      return reply.status(404).send(
        errorResponse('Post not found', 'POST_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(post, 'Post updated successfully')
    );
  } catch (error) {
    console.error('Update post error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'UPDATE_ERROR')
    );
  }
};

export const deletePost = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { postId } = request.params;

    const post = await Post.findOneAndDelete({ _id: postId, userId });

    if (!post) {
      return reply.status(404).send(
        errorResponse('Post not found', 'POST_NOT_FOUND')
      );
    }

    // Delete from search index
    const SearchService = (await import('../services/search.service.js')).default;
    await SearchService.deletePost(postId);

    return reply.send(
      successResponse(null, 'Post deleted successfully')
    );
  } catch (error) {
    console.error('Delete post error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'DELETE_ERROR')
    );
  }
};

export const getStories = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const {
      accountId,
      page = 1,
      limit = 20,
      sort = 'timestamp',
      order = 'desc',
    } = request.query;

    const query = { userId };
    
    if (accountId) {
      query.accountId = accountId;
    }

    const total = await Story.countDocuments(query);
    const stories = await Story.find(query)
      .sort({ [sort]: order === 'desc' ? -1 : 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    return reply.send(
      successResponse(
        stories,
        'Stories retrieved successfully',
        paginationMeta(page, limit, total)
      )
    );
  } catch (error) {
    console.error('Get stories error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'FETCH_ERROR')
    );
  }
};

export const getStats = async (request, reply) => {
  try {
    const userId = request.user.userId;

    const [totalPosts, totalStories, totalAccounts, recentSyncJobs] = await Promise.all([
      Post.countDocuments({ userId }),
      Story.countDocuments({ userId }),
      InstagramAccount.countDocuments({ userId, isActive: true }),
      SyncJob.find({ userId }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    // Get processing stats
    const [pendingPosts, completedPosts, failedPosts] = await Promise.all([
      Post.countDocuments({ userId, processingStatus: 'pending' }),
      Post.countDocuments({ userId, processingStatus: 'completed' }),
      Post.countDocuments({ userId, processingStatus: 'failed' }),
    ]);

    return reply.send(
      successResponse({
        totalPosts,
        totalStories,
        totalAccounts,
        processing: {
          pending: pendingPosts,
          completed: completedPosts,
          failed: failedPosts,
        },
        recentSyncJobs,
      }, 'Stats retrieved successfully')
    );
  } catch (error) {
    console.error('Get stats error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'STATS_ERROR')
    );
  }
};

export default {
  getPosts,
  getPost,
  updatePost,
  deletePost,
  getStories,
  getStats,
};
