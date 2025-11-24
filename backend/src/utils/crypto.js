import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;

// Derive key from encryption key env variable
const getKey = () => {
  const encryptionKey = process.env.ENCRYPTION_KEY || 'default-key-change-in-production-32';
  
  // Ensure key is 32 bytes
  if (encryptionKey.length < KEY_LENGTH) {
    return Buffer.concat([Buffer.from(encryptionKey), Buffer.alloc(KEY_LENGTH - encryptionKey.length)]);
  }
  
  return Buffer.from(encryptionKey.substring(0, KEY_LENGTH));
};

/**
 * Encrypt a string (e.g., Instagram access token)
 */
export const encrypt = (text) => {
  if (!text) return '';
  
  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const salt = crypto.randomBytes(SALT_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  // Combine salt + iv + tag + encrypted
  return salt.toString('hex') + iv.toString('hex') + tag.toString('hex') + encrypted;
};

/**
 * Decrypt a string
 */
export const decrypt = (encryptedData) => {
  if (!encryptedData) return '';
  
  try {
    const key = getKey();
    
    // Extract components
    const salt = Buffer.from(encryptedData.substring(0, SALT_LENGTH * 2), 'hex');
    const iv = Buffer.from(
      encryptedData.substring(SALT_LENGTH * 2, SALT_LENGTH * 2 + IV_LENGTH * 2),
      'hex'
    );
    const tag = Buffer.from(
      encryptedData.substring(
        SALT_LENGTH * 2 + IV_LENGTH * 2,
        SALT_LENGTH * 2 + IV_LENGTH * 2 + TAG_LENGTH * 2
      ),
      'hex'
    );
    const encrypted = encryptedData.substring(SALT_LENGTH * 2 + IV_LENGTH * 2 + TAG_LENGTH * 2);
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error.message);
    throw new Error('Failed to decrypt data');
  }
};

/**
 * Hash a password using bcrypt (handled in User model)
 * This is a utility for manual hashing if needed
 */
export const hashPassword = async (password) => {
  const bcrypt = await import('bcryptjs');
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

/**
 * Compare password with hash
 */
export const comparePassword = async (password, hash) => {
  const bcrypt = await import('bcryptjs');
  return await bcrypt.compare(password, hash);
};

export default {
  encrypt,
  decrypt,
  hashPassword,
  comparePassword,
};
