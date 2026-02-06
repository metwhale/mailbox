/**
 * AES-256-GCM Encryption utilities for secure password storage
 */
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // GCM recommended IV length
const AUTH_TAG_LENGTH = 16;
const SALT_LENGTH = 32;
const KEY_LENGTH = 32; // 256 bits

/**
 * Derives a 256-bit key from a master password using PBKDF2
 */
export function deriveKey(masterPassword: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(masterPassword, salt, 100000, KEY_LENGTH, 'sha256');
}

/**
 * Gets the encryption key from environment or generates a default one
 * In production, ENCRYPTION_KEY should be set in environment variables
 */
export function getEncryptionKey(): { key: Buffer; salt: Buffer } {
  const masterPassword = process.env.ENCRYPTION_KEY || 'default-dev-key-change-in-production';
  
  // Use a fixed salt derived from the master password for consistency
  // In production, you might want to store this salt separately
  const salt = crypto.createHash('sha256')
    .update(masterPassword + '-salt')
    .digest()
    .subarray(0, SALT_LENGTH);
  
  const key = deriveKey(masterPassword, salt);
  return { key, salt };
}

/**
 * Encrypts a plaintext string using AES-256-GCM
 * Returns a base64-encoded string containing: salt + iv + authTag + ciphertext
 */
export function encrypt(plaintext: string): string {
  if (!plaintext) return '';
  
  const { key, salt } = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  
  const authTag = cipher.getAuthTag();
  
  // Combine: salt (32) + iv (12) + authTag (16) + ciphertext
  const combined = Buffer.concat([salt, iv, authTag, encrypted]);
  
  return combined.toString('base64');
}

/**
 * Decrypts an AES-256-GCM encrypted string
 * Input should be a base64-encoded string from encrypt()
 */
export function decrypt(encryptedData: string): string {
  if (!encryptedData) return '';
  
  const combined = Buffer.from(encryptedData, 'base64');
  
  // Extract components
  const salt = combined.subarray(0, SALT_LENGTH);
  const iv = combined.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const authTag = combined.subarray(
    SALT_LENGTH + IV_LENGTH,
    SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH
  );
  const ciphertext = combined.subarray(SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH);
  
  // Derive the same key using the extracted salt
  const masterPassword = process.env.ENCRYPTION_KEY || 'default-dev-key-change-in-production';
  const key = deriveKey(masterPassword, salt);
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  
  decipher.setAuthTag(authTag);
  
  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  
  return decrypted.toString('utf8');
}

/**
 * Generates a random session token
 */
export function generateToken(length = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Generates a UUID v4
 */
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Hashes a string using SHA-256 (for non-reversible hashing)
 */
export function hash(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}
