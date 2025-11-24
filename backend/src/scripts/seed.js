import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import InstagramAccount from '../models/InstagramAccount.js';
import Post from '../models/Post.js';
import Story from '../models/Story.js';
import SyncJob from '../models/SyncJob.js';
import { encrypt } from '../utils/crypto.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      InstagramAccount.deleteMany({}),
      Post.deleteMany({}),
      Story.deleteMany({}),
      SyncJob.deleteMany({}),
    ]);
    console.log('✅ Cleared existing data\n');

    // Create users
    console.log('👤 Creating users...');
    const user1 = await User.create({
      email: 'demo@igmemorybot.com',
      password: 'Demo123!@#',
      name: 'Demo User',
      settings: {
        llmProvider: 'openai',
        llmModel: 'gpt-4o-mini',
        llmBaseUrl: 'https://api.openai.com/v1',
        retentionDays: 0,
        autoSync: false,
        enableOCR: true,
        enableAutoTagging: true,
      },
    });

    const user2 = await User.create({
      email: 'test@example.com',
      password: 'Test123!@#',
      name: 'Test User',
    });

    console.log(`✅ Created ${2} users\n`);

    // Create Instagram accounts
    console.log('📱 Creating Instagram accounts...');
    const account1 = await InstagramAccount.create({
      userId: user1._id,
      igUserId: 'mock_user_12345',
      username: 'demo_traveler',
      accountType: 'BUSINESS',
      profilePictureUrl: 'https://i.pravatar.cc/150?u=demo_traveler',
      encryptedAccessToken: encrypt('mock_long_lived_token_demo'),
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
      isLongLivedToken: true,
      lastSyncAt: new Date(),
      lastSyncStatus: 'success',
      totalPostsSynced: 7,
      totalStoriesSynced: 2,
      permissions: ['instagram_basic', 'instagram_content_publish'],
      isActive: true,
    });

    const account2 = await InstagramAccount.create({
      userId: user2._id,
      igUserId: 'mock_user_67890',
      username: 'foodie_lover',
      accountType: 'CREATOR',
      profilePictureUrl: 'https://i.pravatar.cc/150?u=foodie_lover',
      encryptedAccessToken: encrypt('mock_long_lived_token_test'),
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isLongLivedToken: true,
      lastSyncAt: new Date(),
      lastSyncStatus: 'success',
      totalPostsSynced: 3,
      totalStoriesSynced: 2,
      permissions: ['instagram_basic'],
      isActive: true,
    });

    console.log(`✅ Created ${2} Instagram accounts\n`);

    // Create posts
    console.log('📸 Creating posts...');
    const postsData = [
      // User 1 Posts (demo_traveler)
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_001',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_001',
        caption: 'Beautiful sunset at Santorini 🌅 Never felt so peaceful. The white buildings against the orange sky are just magical! #travel #greece #sunset #vacation #santorini',
        timestamp: new Date('2024-11-20T18:00:00Z'),
        ocrText: 'Santorini Greece Paradise Resort',
        detectedLabels: [
          { description: 'sunset', score: 0.95 },
          { description: 'ocean', score: 0.89 },
          { description: 'architecture', score: 0.82 },
          { description: 'sky', score: 0.91 },
        ],
        detectedObjects: [
          { name: 'sky', score: 0.91 },
          { name: 'building', score: 0.85 },
          { name: 'ocean', score: 0.88 },
        ],
        dominantColors: ['rgb(255,100,50)', 'rgb(100,150,200)', 'rgb(250,200,150)'],
        tags: ['travel', 'greece', 'sunset', 'vacation', 'santorini', 'beach', 'ocean', 'europe'],
        categories: ['trip'],
        tagConfidence: { trip: 0.92 },
        likeCount: 245,
        commentsCount: 18,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_002',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_002',
        caption: 'Happy 30th Birthday to me! 🎂🎉 Best celebration ever with amazing friends and family! Feeling grateful and blessed 💖 #birthday #celebration #30 #milestone #blessed',
        timestamp: new Date('2024-11-15T14:30:00Z'),
        ocrText: 'Happy Birthday 30',
        detectedLabels: [
          { description: 'cake', score: 0.97 },
          { description: 'birthday', score: 0.94 },
          { description: 'celebration', score: 0.88 },
          { description: 'dessert', score: 0.85 },
          { description: 'candle', score: 0.90 },
        ],
        detectedObjects: [
          { name: 'cake', score: 0.96 },
          { name: 'candle', score: 0.89 },
          { name: 'person', score: 0.85 },
        ],
        tags: ['birthday', 'celebration', '30', 'cake', 'party', 'milestone', 'blessed'],
        categories: ['birthday'],
        tagConfidence: { birthday: 0.95 },
        likeCount: 389,
        commentsCount: 52,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_003',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_003',
        caption: 'First day at my dream job! 💼✨ So excited for this new chapter at Tech Solutions Inc. Ready to make an impact! #newjob #career #motivated #softwareengineer #techindustry',
        timestamp: new Date('2024-11-10T09:00:00Z'),
        ocrText: 'Tech Solutions Inc. Software Engineer Welcome',
        detectedLabels: [
          { description: 'office', score: 0.91 },
          { description: 'business', score: 0.87 },
          { description: 'professional', score: 0.84 },
          { description: 'workplace', score: 0.88 },
        ],
        detectedObjects: [
          { name: 'desk', score: 0.88 },
          { name: 'computer', score: 0.92 },
          { name: 'person', score: 0.86 },
        ],
        tags: ['newjob', 'career', 'motivated', 'office', 'professional', 'tech', 'engineer'],
        categories: ['new_job'],
        tagConfidence: { new_job: 0.88 },
        likeCount: 156,
        commentsCount: 34,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_004',
        username: 'demo_traveler',
        mediaType: 'CAROUSEL_ALBUM',
        mediaUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_004',
        caption: 'Hiking adventure in the Swiss Alps! 🏔️ Amazing views at 2800m altitude. Mother nature never disappoints! Swipe for more breathtaking shots ➡️ #hiking #mountains #switzerland #adventure #alps #nature',
        timestamp: new Date('2024-11-05T12:00:00Z'),
        ocrText: 'Swiss Alps 2800m Elevation',
        detectedLabels: [
          { description: 'mountain', score: 0.96 },
          { description: 'landscape', score: 0.93 },
          { description: 'nature', score: 0.90 },
          { description: 'hiking', score: 0.87 },
        ],
        tags: ['hiking', 'mountains', 'switzerland', 'adventure', 'nature', 'travel', 'alps'],
        categories: ['trip'],
        tagConfidence: { trip: 0.91 },
        likeCount: 312,
        commentsCount: 28,
        processingStatus: 'completed',
        children: [
          {
            igMediaId: 'child_001',
            mediaType: 'IMAGE',
            mediaUrl: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=800&h=600&fit=crop',
            thumbnailUrl: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=300&fit=crop',
          },
          {
            igMediaId: 'child_002',
            mediaType: 'IMAGE',
            mediaUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
            thumbnailUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
          },
        ],
        indexedAt: new Date(),
      },
      // User 2 Posts (foodie_lover)
      {
        userId: user2._id,
        accountId: account2._id,
        igPostId: 'post_005',
        username: 'foodie_lover',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_005',
        caption: 'Homemade Italian pasta 🍝 Fresh handmade fettuccine with creamy carbonara sauce! Recipe in bio! #food #pasta #italian #cooking #foodie #homemade #italianfood',
        timestamp: new Date('2024-11-18T19:00:00Z'),
        ocrText: 'Authentic Italian Recipe Carbonara',
        detectedLabels: [
          { description: 'food', score: 0.98 },
          { description: 'pasta', score: 0.95 },
          { description: 'dish', score: 0.92 },
          { description: 'cuisine', score: 0.89 },
          { description: 'meal', score: 0.90 },
        ],
        detectedObjects: [
          { name: 'food', score: 0.97 },
          { name: 'plate', score: 0.91 },
          { name: 'fork', score: 0.85 },
        ],
        tags: ['food', 'pasta', 'italian', 'cooking', 'foodie', 'homemade', 'dinner'],
        categories: ['food'],
        tagConfidence: { food: 0.96 },
        likeCount: 423,
        commentsCount: 45,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user2._id,
        accountId: account2._id,
        igPostId: 'post_006',
        username: 'foodie_lover',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_006',
        caption: 'Perfect Friday night pizza 🍕 Margherita with buffalo mozzarella and fresh basil. Living my best life! #pizza #foodporn #friday #dinner #foodie #italian',
        timestamp: new Date('2024-11-22T20:30:00Z'),
        ocrText: 'Margherita Pizza Wood Fired',
        detectedLabels: [
          { description: 'pizza', score: 0.98 },
          { description: 'food', score: 0.96 },
          { description: 'cheese', score: 0.91 },
          { description: 'italian cuisine', score: 0.88 },
        ],
        detectedObjects: [
          { name: 'pizza', score: 0.98 },
          { name: 'plate', score: 0.89 },
        ],
        tags: ['pizza', 'food', 'italian', 'dinner', 'cheese', 'friday'],
        categories: ['food'],
        tagConfidence: { food: 0.97 },
        likeCount: 567,
        commentsCount: 62,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_007',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_007',
        caption: 'Good vibes only ✨ Feeling myself today! #selfie #me #vibes #happy #smile #positivity',
        timestamp: new Date('2024-11-12T16:45:00Z'),
        ocrText: '',
        detectedLabels: [
          { description: 'person', score: 0.95 },
          { description: 'face', score: 0.93 },
          { description: 'selfie', score: 0.91 },
          { description: 'portrait', score: 0.88 },
        ],
        detectedObjects: [
          { name: 'person', score: 0.95 },
          { name: 'face', score: 0.92 },
        ],
        tags: ['selfie', 'portrait', 'smile', 'happy', 'vibes'],
        categories: ['selfie'],
        tagConfidence: { selfie: 0.93 },
        likeCount: 234,
        commentsCount: 19,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_008',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_008',
        caption: 'Finally graduated! 🎓 Master\'s in Computer Science complete! Thank you to everyone who supported me on this journey! #graduation #masters #computerscience #achievement #proud',
        timestamp: new Date('2024-06-15T14:00:00Z'),
        ocrText: 'Masters Computer Science 2024',
        detectedLabels: [
          { description: 'graduation', score: 0.96 },
          { description: 'academic', score: 0.92 },
          { description: 'ceremony', score: 0.88 },
          { description: 'achievement', score: 0.85 },
        ],
        detectedObjects: [
          { name: 'person', score: 0.93 },
          { name: 'graduation cap', score: 0.91 },
        ],
        tags: ['graduation', 'masters', 'education', 'achievement', 'university'],
        categories: ['graduation'],
        tagConfidence: { graduation: 0.94 },
        likeCount: 521,
        commentsCount: 78,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user2._id,
        accountId: account2._id,
        igPostId: 'post_009',
        username: 'foodie_lover',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_009',
        caption: 'Brunch goals 🥞🥓 Fluffy pancakes, crispy bacon, and the best coffee in town! Weekend done right! #brunch #breakfast #food #pancakes #weekend #coffee',
        timestamp: new Date('2024-11-24T11:00:00Z'),
        ocrText: 'Weekend Brunch Menu',
        detectedLabels: [
          { description: 'food', score: 0.97 },
          { description: 'breakfast', score: 0.94 },
          { description: 'pancakes', score: 0.92 },
          { description: 'meal', score: 0.89 },
        ],
        detectedObjects: [
          { name: 'food', score: 0.96 },
          { name: 'plate', score: 0.90 },
          { name: 'cup', score: 0.87 },
        ],
        tags: ['brunch', 'breakfast', 'food', 'pancakes', 'weekend', 'coffee'],
        categories: ['food'],
        tagConfidence: { food: 0.95 },
        likeCount: 298,
        commentsCount: 31,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igPostId: 'post_010',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=300&fit=crop',
        permalink: 'https://instagram.com/p/demo_010',
        caption: 'Best day ever! 💍 She said YES! 💕 Can\'t wait to spend forever with my best friend! #wedding #engaged #proposal #love #bride #groom #happilyeverafter',
        timestamp: new Date('2024-08-10T18:30:00Z'),
        ocrText: 'Engaged August 2024',
        detectedLabels: [
          { description: 'wedding', score: 0.94 },
          { description: 'couple', score: 0.91 },
          { description: 'celebration', score: 0.87 },
          { description: 'love', score: 0.85 },
        ],
        detectedObjects: [
          { name: 'person', score: 0.92 },
          { name: 'ring', score: 0.88 },
        ],
        tags: ['wedding', 'engaged', 'proposal', 'love', 'couple', 'bride'],
        categories: ['wedding'],
        tagConfidence: { wedding: 0.92 },
        likeCount: 892,
        commentsCount: 156,
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
    ];

    const posts = await Post.insertMany(postsData);
    console.log(`✅ Created ${posts.length} posts\n`);

    // Create stories
    console.log('📱 Creating stories...');
    const storiesData = [
      {
        userId: user1._id,
        accountId: account1._id,
        igStoryId: 'story_001',
        username: 'demo_traveler',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1080&h=1920&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=540&h=960&fit=crop',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        expiresAt: new Date(Date.now() + 21 * 60 * 60 * 1000), // 21 hours from now
        ocrText: 'Good morning ☀️ New day new opportunities',
        detectedLabels: [
          { description: 'selfie', score: 0.92 },
          { description: 'person', score: 0.88 },
          { description: 'portrait', score: 0.85 },
        ],
        tags: ['selfie', 'morning', 'goodvibes', 'smile'],
        categories: ['selfie'],
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user1._id,
        accountId: account1._id,
        igStoryId: 'story_002',
        username: 'demo_traveler',
        mediaType: 'VIDEO',
        mediaUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1080&h=1920&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=540&h=960&fit=crop',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 19 * 60 * 60 * 1000),
        ocrText: 'Coffee time ☕ Fuel for the day',
        detectedLabels: [
          { description: 'coffee', score: 0.94 },
          { description: 'beverage', score: 0.89 },
          { description: 'drink', score: 0.87 },
        ],
        tags: ['coffee', 'morning', 'cafe', 'latte'],
        categories: ['food'],
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user2._id,
        accountId: account2._id,
        igStoryId: 'story_003',
        username: 'foodie_lover',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=1080&h=1920&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=540&h=960&fit=crop',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 22 * 60 * 60 * 1000),
        ocrText: 'Lunch prep 🥗',
        detectedLabels: [
          { description: 'food', score: 0.96 },
          { description: 'salad', score: 0.92 },
          { description: 'healthy', score: 0.88 },
        ],
        tags: ['food', 'healthy', 'lunch', 'salad'],
        categories: ['food'],
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
      {
        userId: user2._id,
        accountId: account2._id,
        igStoryId: 'story_004',
        username: 'foodie_lover',
        mediaType: 'IMAGE',
        mediaUrl: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=1080&h=1920&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=540&h=960&fit=crop',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 23 * 60 * 60 * 1000),
        ocrText: 'Burger time! 🍔',
        detectedLabels: [
          { description: 'burger', score: 0.97 },
          { description: 'food', score: 0.95 },
          { description: 'fast food', score: 0.89 },
        ],
        tags: ['burger', 'food', 'lunch', 'fastfood'],
        categories: ['food'],
        processingStatus: 'completed',
        indexedAt: new Date(),
      },
    ];

    const stories = await Story.insertMany(storiesData);
    console.log(`✅ Created ${stories.length} stories\n`);

    // Create sync jobs
    console.log('🔄 Creating sync jobs...');
    const syncJobs = await SyncJob.insertMany([
      {
        userId: user1._id,
        accountId: account1._id,
        jobType: 'initial',
        status: 'completed',
        startedAt: new Date(Date.now() - 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 58 * 60 * 1000),
        stats: {
          postsFound: 25,
          postsNew: 25,
          postsUpdated: 0,
          storiesFound: 5,
          storiesNew: 5,
          storiesUpdated: 0,
          errors: 0,
        },
      },
      {
        userId: user2._id,
        accountId: account2._id,
        jobType: 'manual',
        status: 'completed',
        startedAt: new Date(Date.now() - 30 * 60 * 1000),
        completedAt: new Date(Date.now() - 28 * 60 * 1000),
        stats: {
          postsFound: 15,
          postsNew: 15,
          postsUpdated: 0,
          storiesFound: 0,
          storiesNew: 0,
          storiesUpdated: 0,
          errors: 0,
        },
      },
    ]);
    console.log(`✅ Created ${syncJobs.length} sync jobs\n`);

    // Summary
    console.log('📊 Seeding Summary:');
    console.log('==================');
    console.log(`👤 Users: 2`);
    console.log(`📱 Instagram Accounts: 2`);
    console.log(`📸 Posts: ${posts.length}`);
    console.log(`📱 Stories: ${stories.length}`);
    console.log(`🔄 Sync Jobs: ${syncJobs.length}`);
    console.log('==================\n');

    console.log('✅ Database seeding completed!\n');
    console.log('🔐 Test Credentials:');
    console.log('==================');
    console.log('User 1 (Demo Traveler - Travel & Life)');
    console.log('Email: demo@igmemorybot.com');
    console.log('Password: Demo123!@#');
    console.log(`Posts: ${posts.filter(p => p.userId.equals(user1._id)).length}`);
    console.log(`Stories: ${stories.filter(s => s.userId.equals(user1._id)).length}`);
    console.log('Categories: trip, birthday, new_job, graduation, wedding, selfie\n');
    
    console.log('User 2 (Foodie Lover - Food Enthusiast)');
    console.log('Email: test@example.com');
    console.log('Password: Test123!@#');
    console.log(`Posts: ${posts.filter(p => p.userId.equals(user2._id)).length}`);
    console.log(`Stories: ${stories.filter(s => s.userId.equals(user2._id)).length}`);
    console.log('Categories: food\n');
    console.log('==================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
