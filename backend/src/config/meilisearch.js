import { MeiliSearch } from 'meilisearch';
import dotenv from 'dotenv';

dotenv.config();

const client = new MeiliSearch({
  host: process.env.MEILI_HOST || 'http://localhost:7700',
  apiKey: process.env.MEILI_MASTER_KEY || 'masterKey',
});

export const initializeMeilisearch = async () => {
  try {
    // Test connection
    const health = await client.health();
    console.log('Meilisearch connected:', health.status);

    // Create indexes
    await client.createIndex('posts', { primaryKey: 'id' });
    await client.createIndex('stories', { primaryKey: 'id' });

    // Configure searchable and filterable attributes
    const postsIndex = client.index('posts');
    await postsIndex.updateSearchableAttributes([
      'caption',
      'ocrText',
      'detectedLabels',
      'tags',
      'username',
    ]);

    await postsIndex.updateFilterableAttributes([
      'userId',
      'accountId',
      'tags',
      'mediaType',
      'timestamp',
      'createdAt',
    ]);

    await postsIndex.updateSortableAttributes(['timestamp', 'createdAt']);

    const storiesIndex = client.index('stories');
    await storiesIndex.updateSearchableAttributes([
      'ocrText',
      'detectedLabels',
      'tags',
      'username',
    ]);

    await storiesIndex.updateFilterableAttributes([
      'userId',
      'accountId',
      'tags',
      'mediaType',
      'timestamp',
      'createdAt',
      'expiresAt',
    ]);

    await storiesIndex.updateSortableAttributes(['timestamp', 'createdAt']);

    console.log('Meilisearch indexes initialized');
  } catch (error) {
    if (error.code !== 'index_already_exists') {
      console.error('Meilisearch initialization error:', error.message);
    }
  }
};

export default client;
