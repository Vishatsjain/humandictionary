import Post from '../models/Post.js';
import Story from '../models/Story.js';
import SearchService from '../services/search.service.js';
import LLMService from '../services/llm.service.js';
import User from '../models/User.js';
import { successResponse, errorResponse, paginationMeta } from '../utils/response.js';

/**
 * Search Controller
 */

export const searchPosts = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const {
      q = '',
      tags,
      categories,
      mediaType,
      startDate,
      endDate,
      accountId,
      page = 1,
      limit = 20,
      sort = 'timestamp',
    } = request.query;

    const filters = {
      accountId,
      tags: tags ? tags.split(',') : undefined,
      categories: categories ? categories.split(',') : undefined,
      mediaType,
      startDate,
      endDate,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      sort,
    };

    const results = await SearchService.searchPosts(userId, q, filters);

    // Get full post details from MongoDB
    const postIds = results.hits.map(hit => hit.id);
    const posts = await Post.find({ _id: { $in: postIds } })
      .sort({ [sort]: -1 })
      .lean();

    // Maintain search result order
    const orderedPosts = postIds
      .map(id => posts.find(p => p._id.toString() === id))
      .filter(Boolean);

    return reply.send(
      successResponse(
        orderedPosts,
        'Search completed',
        paginationMeta(page, limit, results.total)
      )
    );
  } catch (error) {
    console.error('Search error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'SEARCH_ERROR')
    );
  }
};

export const searchStories = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const {
      q = '',
      tags,
      categories,
      accountId,
      page = 1,
      limit = 20,
      sort = 'timestamp',
    } = request.query;

    const filters = {
      accountId,
      tags: tags ? tags.split(',') : undefined,
      categories: categories ? categories.split(',') : undefined,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      sort,
    };

    const results = await SearchService.searchStories(userId, q, filters);

    const storyIds = results.hits.map(hit => hit.id);
    const stories = await Story.find({ _id: { $in: storyIds } })
      .sort({ [sort]: -1 })
      .lean();

    const orderedStories = storyIds
      .map(id => stories.find(s => s._id.toString() === id))
      .filter(Boolean);

    return reply.send(
      successResponse(
        orderedStories,
        'Search completed',
        paginationMeta(page, limit, results.total)
      )
    );
  } catch (error) {
    console.error('Search error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'SEARCH_ERROR')
    );
  }
};

export const searchAll = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { q = '', page = 1, limit = 20 } = request.query;

    const filters = {
      limit: Math.floor(parseInt(limit) / 2),
      offset: (parseInt(page) - 1) * Math.floor(parseInt(limit) / 2),
      sort: 'timestamp',
    };

    const [postsResults, storiesResults] = await Promise.all([
      SearchService.searchPosts(userId, q, filters),
      SearchService.searchStories(userId, q, filters),
    ]);

    const postIds = postsResults.hits.map(hit => hit.id);
    const storyIds = storiesResults.hits.map(hit => hit.id);

    const [posts, stories] = await Promise.all([
      Post.find({ _id: { $in: postIds } }).sort({ timestamp: -1 }).lean(),
      Story.find({ _id: { $in: storyIds } }).sort({ timestamp: -1 }).lean(),
    ]);

    const combined = [
      ...posts.map(p => ({ ...p, type: 'post' })),
      ...stories.map(s => ({ ...s, type: 'story' })),
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return reply.send(
      successResponse(
        combined,
        'Search completed',
        {
          total: postsResults.total + storiesResults.total,
          posts: postsResults.total,
          stories: storiesResults.total,
        }
      )
    );
  } catch (error) {
    console.error('Search error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'SEARCH_ERROR')
    );
  }
};

export const getPopularTags = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { limit = 20 } = request.query;

    const tags = await SearchService.getPopularTags(userId, parseInt(limit));

    return reply.send(
      successResponse(tags, 'Popular tags retrieved')
    );
  } catch (error) {
    console.error('Get popular tags error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'TAGS_ERROR')
    );
  }
};

export const chatQuery = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const { query } = request.body;

    if (!query) {
      return reply.status(400).send(
        errorResponse('Query is required', 'INVALID_INPUT')
      );
    }

    // Get user settings for LLM config
    const user = await User.findById(userId);
    
    if (!user.settings?.llmApiKey) {
      return reply.status(400).send(
        errorResponse('LLM API key not configured. Please update your settings.', 'LLM_NOT_CONFIGURED')
      );
    }

    const llmService = new LLMService({
      provider: user.settings.llmProvider,
      apiKey: user.settings.llmApiKey,
      model: user.settings.llmModel,
      baseUrl: user.settings.llmBaseUrl,
    });

    // Generate search query from natural language
    const searchQuery = await llmService.generateSearchQuery(query);

    // Search for relevant content
    const filters = {
      tags: searchQuery.tags,
      categories: searchQuery.categories,
      mediaType: searchQuery.mediaType,
      startDate: searchQuery.dateRange?.start,
      endDate: searchQuery.dateRange?.end,
      limit: 10,
    };

    const results = await SearchService.searchPosts(
      userId,
      searchQuery.keywords?.join(' ') || query,
      filters
    );

    const postIds = results.hits.map(hit => hit.id);
    const posts = await Post.find({ _id: { $in: postIds } }).lean();

    // Generate natural language response
    const response = await llmService.queryMemories(query, posts);

    return reply.send(
      successResponse(
        {
          answer: response.content,
          results: posts,
          searchQuery,
          usage: response.usage,
        },
        'Chat query completed'
      )
    );
  } catch (error) {
    console.error('Chat query error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'CHAT_ERROR')
    );
  }
};

export default {
  searchPosts,
  searchStories,
  searchAll,
  getPopularTags,
  chatQuery,
};
