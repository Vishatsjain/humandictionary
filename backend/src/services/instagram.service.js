import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const INSTAGRAM_API_VERSION = 'v21.0';
const BASE_URL = process.env.INSTAGRAM_API_BASE_URL || `https://graph.facebook.com/${INSTAGRAM_API_VERSION}`;

/**
 * Instagram Graph API Service
 */
class InstagramService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.client = axios.create({
      baseURL: BASE_URL,
      params: {
        access_token: accessToken,
      },
    });
  }

  /**
   * Get user profile info
   */
  async getUserProfile(userId = 'me') {
    try {
      const response = await this.client.get(`/${userId}`, {
        params: {
          fields: 'id,username,account_type,media_count,profile_picture_url',
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get user media (posts)
   */
  async getUserMedia(userId = 'me', limit = 25, after = null) {
    try {
      const params = {
        fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,children{id,media_type,media_url,thumbnail_url}',
        limit,
      };

      if (after) {
        params.after = after;
      }

      const response = await this.client.get(`/${userId}/media`, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all user media with pagination
   */
  async getAllUserMedia(userId = 'me', maxPosts = 100) {
    const allMedia = [];
    let after = null;
    let hasMore = true;

    while (hasMore && allMedia.length < maxPosts) {
      const response = await this.getUserMedia(userId, 25, after);
      allMedia.push(...response.data);

      if (response.paging && response.paging.next && response.paging.cursors.after) {
        after = response.paging.cursors.after;
      } else {
        hasMore = false;
      }

      // Rate limiting - wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return allMedia.slice(0, maxPosts);
  }

  /**
   * Get user stories
   */
  async getUserStories(userId = 'me') {
    try {
      const response = await this.client.get(`/${userId}/stories`, {
        params: {
          fields: 'id,media_type,media_url,thumbnail_url,timestamp',
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get media insights (for business/creator accounts)
   */
  async getMediaInsights(mediaId) {
    try {
      const response = await this.client.get(`/${mediaId}/insights`, {
        params: {
          metric: 'impressions,reach,engagement',
        },
      });
      return response.data;
    } catch (error) {
      // Insights might not be available for all media
      console.warn(`Could not fetch insights for media ${mediaId}:`, error.message);
      return null;
    }
  }

  /**
   * Exchange short-lived token for long-lived token
   */
  static async exchangeCodeForToken(code) {
    try {
      const response = await axios.get(`https://graph.facebook.com/${INSTAGRAM_API_VERSION}/oauth/access_token`, {
        params: {
          client_id: process.env.INSTAGRAM_APP_ID,
          client_secret: process.env.INSTAGRAM_APP_SECRET,
          grant_type: 'authorization_code',
          redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
          code,
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get long-lived token (60 days)
   */
  static async getLongLivedToken(shortLivedToken) {
    try {
      const response = await axios.get(`https://graph.facebook.com/${INSTAGRAM_API_VERSION}/oauth/access_token`, {
        params: {
          grant_type: 'ig_exchange_token',
          client_secret: process.env.INSTAGRAM_APP_SECRET,
          access_token: shortLivedToken,
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Refresh long-lived token
   */
  static async refreshToken(accessToken) {
    try {
      const response = await axios.get(`https://graph.facebook.com/${INSTAGRAM_API_VERSION}/oauth/access_token`, {
        params: {
          grant_type: 'ig_refresh_token',
          access_token: accessToken,
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors
   */
  static handleError(error) {
    if (error.response) {
      const { status, data } = error.response;
      const message = data.error?.message || 'Instagram API error';
      const code = data.error?.code || status;

      return new Error(`Instagram API Error (${code}): ${message}`);
    }
    return error;
  }
}

export default InstagramService;
