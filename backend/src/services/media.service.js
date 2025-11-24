import { Client } from 'minio';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';
import axios from 'axios';

dotenv.config();

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);

let minioClient = null;

/**
 * Initialize MinIO client if enabled
 */
const getMinioClient = () => {
  if (!minioClient && process.env.MINIO_ENABLED === 'true') {
    try {
      minioClient = new Client({
        endPoint: process.env.MINIO_ENDPOINT || 'localhost',
        port: parseInt(process.env.MINIO_PORT) || 9000,
        useSSL: process.env.MINIO_USE_SSL === 'true',
        accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
        secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
      });

      console.log('MinIO client initialized');
    } catch (error) {
      console.error('Failed to initialize MinIO:', error.message);
    }
  }
  return minioClient;
};

/**
 * Media Storage Service
 * Handles local file storage or MinIO object storage
 */
class MediaService {
  static LOCAL_STORAGE_DIR = path.join(process.cwd(), 'uploads');
  static BUCKET_NAME = process.env.MINIO_BUCKET || 'ig-memory-bot';

  /**
   * Initialize storage
   */
  static async initialize() {
    const client = getMinioClient();

    if (client) {
      // Ensure bucket exists
      const exists = await client.bucketExists(this.BUCKET_NAME);
      if (!exists) {
        await client.makeBucket(this.BUCKET_NAME, 'us-east-1');
        console.log(`MinIO bucket created: ${this.BUCKET_NAME}`);
      }
    } else {
      // Ensure local directory exists
      try {
        await mkdir(this.LOCAL_STORAGE_DIR, { recursive: true });
        console.log(`Local storage directory created: ${this.LOCAL_STORAGE_DIR}`);
      } catch (error) {
        if (error.code !== 'EEXIST') {
          throw error;
        }
      }
    }
  }

  /**
   * Download and store media from URL
   */
  static async downloadMedia(mediaUrl, filename) {
    try {
      const response = await axios.get(mediaUrl, {
        responseType: 'arraybuffer',
        timeout: 30000,
      });

      const buffer = Buffer.from(response.data);
      const contentType = response.headers['content-type'] || 'image/jpeg';

      return await this.storeMedia(buffer, filename, contentType);
    } catch (error) {
      console.error('Failed to download media:', error.message);
      throw error;
    }
  }

  /**
   * Store media (MinIO or local)
   */
  static async storeMedia(buffer, filename, contentType = 'image/jpeg') {
    const client = getMinioClient();

    if (client) {
      // Store in MinIO
      await client.putObject(this.BUCKET_NAME, filename, buffer, buffer.length, {
        'Content-Type': contentType,
      });

      // Generate URL
      return await client.presignedGetObject(this.BUCKET_NAME, filename, 24 * 60 * 60);
    } else {
      // Store locally
      const filePath = path.join(this.LOCAL_STORAGE_DIR, filename);
      await writeFile(filePath, buffer);
      
      return `/uploads/${filename}`;
    }
  }

  /**
   * Get media URL
   */
  static async getMediaUrl(filename) {
    const client = getMinioClient();

    if (client) {
      return await client.presignedGetObject(this.BUCKET_NAME, filename, 24 * 60 * 60);
    } else {
      return `/uploads/${filename}`;
    }
  }

  /**
   * Delete media
   */
  static async deleteMedia(filename) {
    const client = getMinioClient();

    if (client) {
      await client.removeObject(this.BUCKET_NAME, filename);
    } else {
      const filePath = path.join(this.LOCAL_STORAGE_DIR, filename);
      try {
        await fs.promises.unlink(filePath);
      } catch (error) {
        console.error('Failed to delete local file:', error.message);
      }
    }
  }

  /**
   * Generate filename for media
   */
  static generateFilename(userId, mediaId, extension = 'jpg') {
    const timestamp = Date.now();
    return `${userId}/${mediaId}_${timestamp}.${extension}`;
  }

  /**
   * Extract file extension from URL or content type
   */
  static getExtension(urlOrContentType) {
    if (urlOrContentType.startsWith('http')) {
      const url = new URL(urlOrContentType);
      const ext = path.extname(url.pathname).slice(1);
      return ext || 'jpg';
    }

    const typeMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'video/mp4': 'mp4',
      'video/quicktime': 'mov',
    };

    return typeMap[urlOrContentType] || 'jpg';
  }

  /**
   * Check if storage is available
   */
  static async healthCheck() {
    const client = getMinioClient();

    if (client) {
      try {
        await client.bucketExists(this.BUCKET_NAME);
        return { storage: 'minio', status: 'healthy' };
      } catch (error) {
        return { storage: 'minio', status: 'unhealthy', error: error.message };
      }
    } else {
      try {
        await fs.promises.access(this.LOCAL_STORAGE_DIR);
        return { storage: 'local', status: 'healthy' };
      } catch (error) {
        return { storage: 'local', status: 'unhealthy', error: error.message };
      }
    }
  }
}

export default MediaService;
