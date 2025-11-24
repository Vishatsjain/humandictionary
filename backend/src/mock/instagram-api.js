import Fastify from 'fastify';
import cors from '@fastify/cors';

const PORT = 3001;
const HOST = '0.0.0.0';

/**
 * Mock Instagram Graph API for local development
 */

// Mock data
const mockUser = {
  id: 'mock_user_12345',
  username: 'test_user',
  account_type: 'BUSINESS',
  media_count: 50,
  profile_picture_url: 'https://via.placeholder.com/150',
};

const generateMockPosts = (count = 20) => {
  const posts = [];
  const now = Date.now();
  
  const captions = [
    'Beautiful sunset at the beach 🌅 #travel #beach #vacation',
    'Happy birthday to me! 🎂🎉 #birthday #celebration',
    'First day at my new job! Excited for this journey 💼 #newjob #career',
    'Graduation day! Dreams do come true 🎓 #graduation #achievement',
    'Just got married to my best friend ❤️ #wedding #love',
    'Delicious homemade pasta 🍝 #food #cooking #italian',
    'Selfie game strong 💪 #selfie #mood',
    'Amazing concert last night! 🎸 #concert #music #event',
    'Exploring the mountains ⛰️ #hiking #nature #adventure',
    'Coffee and good vibes ☕ #coffee #morning',
  ];

  const mediaTypes = ['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'];

  for (let i = 0; i < count; i++) {
    const mediaType = mediaTypes[Math.floor(Math.random() * mediaTypes.length)];
    const timestamp = new Date(now - i * 24 * 60 * 60 * 1000).toISOString();
    
    posts.push({
      id: `mock_post_${i + 1}`,
      caption: captions[i % captions.length],
      media_type: mediaType,
      media_url: `https://picsum.photos/800/600?random=${i}`,
      thumbnail_url: `https://picsum.photos/400/300?random=${i}`,
      permalink: `https://instagram.com/p/mock_${i}`,
      timestamp,
      like_count: Math.floor(Math.random() * 500),
      comments_count: Math.floor(Math.random() * 50),
      ...(mediaType === 'CAROUSEL_ALBUM' && {
        children: {
          data: [
            {
              id: `mock_child_${i}_1`,
              media_type: 'IMAGE',
              media_url: `https://picsum.photos/800/600?random=${i}a`,
              thumbnail_url: `https://picsum.photos/400/300?random=${i}a`,
            },
            {
              id: `mock_child_${i}_2`,
              media_type: 'IMAGE',
              media_url: `https://picsum.photos/800/600?random=${i}b`,
              thumbnail_url: `https://picsum.photos/400/300?random=${i}b`,
            },
          ],
        },
      }),
    });
  }
  
  return posts;
};

const generateMockStories = (count = 5) => {
  const stories = [];
  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    stories.push({
      id: `mock_story_${i + 1}`,
      media_type: i % 2 === 0 ? 'IMAGE' : 'VIDEO',
      media_url: `https://picsum.photos/1080/1920?random=story${i}`,
      thumbnail_url: `https://picsum.photos/540/960?random=story${i}`,
      timestamp: new Date(now - i * 60 * 60 * 1000).toISOString(),
    });
  }
  
  return stories;
};

const createMockServer = async () => {
  const fastify = Fastify({
    logger: true,
  });

  await fastify.register(cors, {
    origin: true,
  });

  // Get user profile
  fastify.get('/me', async (request, reply) => {
    return mockUser;
  });

  fastify.get('/:userId', async (request, reply) => {
    return mockUser;
  });

  // Get user media (posts)
  fastify.get('/me/media', async (request, reply) => {
    const { limit = 25, after } = request.query;
    
    const allPosts = generateMockPosts(50);
    const startIndex = after ? parseInt(after) : 0;
    const endIndex = Math.min(startIndex + parseInt(limit), allPosts.length);
    
    const posts = allPosts.slice(startIndex, endIndex);
    
    return {
      data: posts,
      paging: {
        cursors: {
          after: endIndex < allPosts.length ? endIndex.toString() : null,
        },
        next: endIndex < allPosts.length ? `http://localhost:${PORT}/me/media?after=${endIndex}` : null,
      },
    };
  });

  fastify.get('/:userId/media', async (request, reply) => {
    return fastify.inject({
      method: 'GET',
      url: '/me/media',
      query: request.query,
    });
  });

  // Get user stories
  fastify.get('/me/stories', async (request, reply) => {
    return {
      data: generateMockStories(5),
    };
  });

  fastify.get('/:userId/stories', async (request, reply) => {
    return {
      data: generateMockStories(5),
    };
  });

  // Media insights (optional)
  fastify.get('/:mediaId/insights', async (request, reply) => {
    return {
      data: [
        { name: 'impressions', values: [{ value: Math.floor(Math.random() * 1000) }] },
        { name: 'reach', values: [{ value: Math.floor(Math.random() * 800) }] },
        { name: 'engagement', values: [{ value: Math.floor(Math.random() * 200) }] },
      ],
    };
  });

  // OAuth endpoints
  fastify.get('/oauth/access_token', async (request, reply) => {
    const { grant_type } = request.query;

    if (grant_type === 'authorization_code') {
      return {
        access_token: 'mock_short_lived_token_' + Date.now(),
        token_type: 'bearer',
      };
    }

    if (grant_type === 'ig_exchange_token') {
      return {
        access_token: 'mock_long_lived_token_' + Date.now(),
        token_type: 'bearer',
        expires_in: 5184000, // 60 days
      };
    }

    if (grant_type === 'ig_refresh_token') {
      return {
        access_token: 'mock_refreshed_token_' + Date.now(),
        token_type: 'bearer',
        expires_in: 5184000,
      };
    }

    return reply.status(400).send({ error: 'Invalid grant_type' });
  });

  return fastify;
};

const start = async () => {
  try {
    const fastify = await createMockServer();
    await fastify.listen({ port: PORT, host: HOST });

    console.log('\n🎭 Mock Instagram Graph API running');
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`👤 Mock User ID: ${mockUser.id}`);
    console.log(`📸 Mock Posts: 50`);
    console.log(`📱 Mock Stories: 5\n`);
  } catch (error) {
    console.error('Failed to start mock API:', error);
    process.exit(1);
  }
};

start();
