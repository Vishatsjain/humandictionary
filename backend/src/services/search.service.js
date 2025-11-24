import meilisearchClient from '../config/meilisearch.js';

/**
 * Search Service using Meilisearch
 */
class SearchService {
  /**
   * Index a post
   */
  static async indexPost(post) {
    try {
      const index = meilisearchClient.index('posts');
      
      const document = {
        id: post._id.toString(),
        userId: post.userId.toString(),
        accountId: post.accountId.toString(),
        igPostId: post.igPostId,
        username: post.username,
        caption: post.caption || '',
        ocrText: post.ocrText || '',
        detectedLabels: post.detectedLabels?.map(l => l.description) || [],
        tags: post.tags || [],
        categories: post.categories || [],
        mediaType: post.mediaType,
        timestamp: new Date(post.timestamp).getTime(),
        createdAt: new Date(post.createdAt).getTime(),
        thumbnailUrl: post.thumbnailUrl,
        permalink: post.permalink,
      };

      await index.addDocuments([document]);
      return true;
    } catch (error) {
      console.error('Failed to index post:', error.message);
      return false;
    }
  }

  /**
   * Index a story
   */
  static async indexStory(story) {
    try {
      const index = meilisearchClient.index('stories');
      
      const document = {
        id: story._id.toString(),
        userId: story.userId.toString(),
        accountId: story.accountId.toString(),
        igStoryId: story.igStoryId,
        username: story.username,
        ocrText: story.ocrText || '',
        detectedLabels: story.detectedLabels?.map(l => l.description) || [],
        tags: story.tags || [],
        categories: story.categories || [],
        mediaType: story.mediaType,
        timestamp: new Date(story.timestamp).getTime(),
        createdAt: new Date(story.createdAt).getTime(),
        expiresAt: story.expiresAt ? new Date(story.expiresAt).getTime() : null,
        thumbnailUrl: story.thumbnailUrl,
      };

      await index.addDocuments([document]);
      return true;
    } catch (error) {
      console.error('Failed to index story:', error.message);
      return false;
    }
  }

  /**
   * Bulk index posts
   */
  static async bulkIndexPosts(posts) {
    try {
      const index = meilisearchClient.index('posts');
      
      const documents = posts.map(post => ({
        id: post._id.toString(),
        userId: post.userId.toString(),
        accountId: post.accountId.toString(),
        igPostId: post.igPostId,
        username: post.username,
        caption: post.caption || '',
        ocrText: post.ocrText || '',
        detectedLabels: post.detectedLabels?.map(l => l.description) || [],
        tags: post.tags || [],
        categories: post.categories || [],
        mediaType: post.mediaType,
        timestamp: new Date(post.timestamp).getTime(),
        createdAt: new Date(post.createdAt).getTime(),
        thumbnailUrl: post.thumbnailUrl,
        permalink: post.permalink,
      }));

      await index.addDocuments(documents);
      return true;
    } catch (error) {
      console.error('Failed to bulk index posts:', error.message);
      return false;
    }
  }

  /**
   * Search posts
   */
  static async searchPosts(userId, query, filters = {}) {
    try {
      const index = meilisearchClient.index('posts');
      
      const filterArray = [`userId = ${userId}`];
      
      if (filters.accountId) {
        filterArray.push(`accountId = ${filters.accountId}`);
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const tagFilters = filters.tags.map(tag => `tags = "${tag}"`).join(' OR ');
        filterArray.push(`(${tagFilters})`);
      }
      
      if (filters.categories && filters.categories.length > 0) {
        const catFilters = filters.categories.map(cat => `categories = "${cat}"`).join(' OR ');
        filterArray.push(`(${catFilters})`);
      }
      
      if (filters.mediaType) {
        filterArray.push(`mediaType = "${filters.mediaType}"`);
      }
      
      if (filters.startDate || filters.endDate) {
        const start = filters.startDate ? new Date(filters.startDate).getTime() : 0;
        const end = filters.endDate ? new Date(filters.endDate).getTime() : Date.now();
        filterArray.push(`timestamp >= ${start} AND timestamp <= ${end}`);
      }

      const searchParams = {
        filter: filterArray.join(' AND '),
        limit: filters.limit || 20,
        offset: filters.offset || 0,
      };

      if (filters.sort) {
        searchParams.sort = [`${filters.sort}:desc`];
      }

      const results = await index.search(query || '', searchParams);
      
      return {
        hits: results.hits,
        total: results.estimatedTotalHits,
        offset: results.offset,
        limit: results.limit,
      };
    } catch (error) {
      console.error('Search error:', error.message);
      throw error;
    }
  }

  /**
   * Search stories
   */
  static async searchStories(userId, query, filters = {}) {
    try {
      const index = meilisearchClient.index('stories');
      
      const filterArray = [`userId = ${userId}`];
      
      if (filters.accountId) {
        filterArray.push(`accountId = ${filters.accountId}`);
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const tagFilters = filters.tags.map(tag => `tags = "${tag}"`).join(' OR ');
        filterArray.push(`(${tagFilters})`);
      }
      
      if (filters.categories && filters.categories.length > 0) {
        const catFilters = filters.categories.map(cat => `categories = "${cat}"`).join(' OR ');
        filterArray.push(`(${catFilters})`);
      }

      const searchParams = {
        filter: filterArray.join(' AND '),
        limit: filters.limit || 20,
        offset: filters.offset || 0,
      };

      if (filters.sort) {
        searchParams.sort = [`${filters.sort}:desc`];
      }

      const results = await index.search(query || '', searchParams);
      
      return {
        hits: results.hits,
        total: results.estimatedTotalHits,
        offset: results.offset,
        limit: results.limit,
      };
    } catch (error) {
      console.error('Search error:', error.message);
      throw error;
    }
  }

  /**
   * Delete post from index
   */
  static async deletePost(postId) {
    try {
      const index = meilisearchClient.index('posts');
      await index.deleteDocument(postId);
      return true;
    } catch (error) {
      console.error('Failed to delete post from index:', error.message);
      return false;
    }
  }

  /**
   * Delete story from index
   */
  static async deleteStory(storyId) {
    try {
      const index = meilisearchClient.index('stories');
      await index.deleteDocument(storyId);
      return true;
    } catch (error) {
      console.error('Failed to delete story from index:', error.message);
      return false;
    }
  }

  /**
   * Get popular tags
   */
  static async getPopularTags(userId, limit = 20) {
    try {
      // This requires faceting - we'll do a facet search
      const index = meilisearchClient.index('posts');
      
      const results = await index.search('', {
        filter: `userId = ${userId}`,
        facets: ['tags'],
        limit: 0,
      });

      const tagFacets = results.facetDistribution?.tags || {};
      
      return Object.entries(tagFacets)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([tag, count]) => ({ tag, count }));
    } catch (error) {
      console.error('Failed to get popular tags:', error.message);
      return [];
    }
  }
}

export default SearchService;
