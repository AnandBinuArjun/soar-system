/**
 * Cryptography Tools Module
 * Provides cryptographic functions for security operations
 */

const crypto = require('crypto');
const { logEvent } = require('./logger');

/**
 * Generate random bytes
 * @param {number} length - Number of bytes to generate
 * @returns {Buffer} - Random bytes
 */
function generateRandomBytes(length) {
  return crypto.randomBytes(length);
}

/**
 * Generate random string
 * @param {number} length - Length of string to generate
 * @param {string} encoding - Encoding format (hex, base64, etc.)
 * @returns {string} - Random string
 */
function generateRandomString(length, encoding = 'hex') {
  return crypto.randomBytes(Math.ceil(length / 2)).toString(encoding).slice(0, length);
}

/**
 * Hash data using SHA-256
 * @param {string|Buffer} data - Data to hash
 * @returns {string} - Hexadecimal hash
 */
function sha256Hash(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Hash data using SHA-512
 * @param {string|Buffer} data - Data to hash
 * @returns {string} - Hexadecimal hash
 */
function sha512Hash(data) {
  return crypto.createHash('sha512').update(data).digest('hex');
}

/**
 * Create HMAC
 * @param {string|Buffer} data - Data to sign
 * @param {string|Buffer} secret - Secret key
 * @param {string} algorithm - Hash algorithm (sha256, sha512, etc.)
 * @returns {string} - Hexadecimal HMAC
 */
function createHMAC(data, secret, algorithm = 'sha256') {
  return crypto.createHmac(algorithm, secret).update(data).digest('hex');
}

/**
 * Encrypt data using AES-256-GCM
 * @param {string|Buffer} data - Data to encrypt
 * @param {string|Buffer} key - Encryption key
 * @returns {Object} - Encrypted data with IV and auth tag
 */
function encryptAES(data, key) {
  // Generate random IV
  const iv = crypto.randomBytes(16);
  
  // Create cipher
  const cipher = crypto.createCipherGCM('aes-256-gcm', key, iv);
  
  // Encrypt data
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  // Get authentication tag
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted: encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
}

/**
 * Decrypt data using AES-256-GCM
 * @param {Object} encryptedData - Encrypted data with IV and auth tag
 * @param {string|Buffer} key - Decryption key
 * @returns {string} - Decrypted data
 */
function decryptAES(encryptedData, key) {
  // Convert hex strings back to buffers
  const iv = Buffer.from(encryptedData.iv, 'hex');
  const authTag = Buffer.from(encryptedData.authTag, 'hex');
  const encrypted = encryptedData.encrypted;
  
  // Create decipher
  const decipher = crypto.createDecipherGCM('aes-256-gcm', key, iv);
  
  // Set authentication tag
  decipher.setAuthTag(authTag);
  
  // Decrypt data
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Generate RSA key pair
 * @param {number} modulusLength - Key length in bits (default: 2048)
 * @returns {Object} - Public and private keys
 */
function generateRSAKeyPair(modulusLength = 2048) {
  return crypto.generateKeyPairSync('rsa', {
    modulusLength: modulusLength,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });
}

/**
 * Encrypt data with RSA public key
 * @param {string|Buffer} data - Data to encrypt
 * @param {string} publicKey - RSA public key (PEM format)
 * @returns {string} - Base64 encoded encrypted data
 */
function encryptWithRSAPublicKey(data, publicKey) {
  return crypto.publicEncrypt(publicKey, Buffer.from(data)).toString('base64');
}

/**
 * Decrypt data with RSA private key
 * @param {string} encryptedData - Base64 encoded encrypted data
 * @param {string} privateKey - RSA private key (PEM format)
 * @returns {string} - Decrypted data
 */
function decryptWithRSAPrivateKey(encryptedData, privateKey) {
  return crypto.privateDecrypt(privateKey, Buffer.from(encryptedData, 'base64')).toString('utf8');
}

/**
 * Create digital signature
 * @param {string|Buffer} data - Data to sign
 * @param {string} privateKey - RSA private key (PEM format)
 * @returns {string} - Base64 encoded signature
 */
function createSignature(data, privateKey) {
  const sign = crypto.createSign('SHA256');
  sign.update(data);
  sign.end();
  return sign.sign(privateKey, 'base64');
}

/**
 * Verify digital signature
 * @param {string|Buffer} data - Signed data
 * @param {string} signature - Base64 encoded signature
 * @param {string} publicKey - RSA public key (PEM format)
 * @returns {boolean} - Whether signature is valid
 */
function verifySignature(data, signature, publicKey) {
  const verify = crypto.createVerify('SHA256');
  verify.update(data);
  verify.end();
  return verify.verify(publicKey, Buffer.from(signature, 'base64'));
}

/**
 * Generate certificate signing request (CSR)
 * @param {Object} options - CSR options
 * @param {string} privateKey - RSA private key (PEM format)
 * @returns {string} - PEM encoded CSR
 */
function generateCSR(options, privateKey) {
  const csr = [
    '-----BEGIN CERTIFICATE REQUEST-----',
    // In a real implementation, this would generate an actual CSR
    // For now, we'll return a mock CSR
    'MIICyzCCAbMCAQAwgYUxCzAJBgNVBAYTAlVTMQswCQYDVQQIDAJDQTEWMBQGA1UE',
    'BwwNU2FuIEZyYW5jaXNjbzEPMA0GA1UECgwGQ29tcGFueTETMBEGA1UEAwwKd3d3',
    'LmV4YW1wbGUuY29tMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2K5J',
    '-----END CERTIFICATE REQUEST-----'
  ].join('\n');
  
  return csr;
}

/**
 * Securely compare two strings to prevent timing attacks
 * @param {string} a - First string
 * @param {string} b - Second string
 * @returns {boolean} - Whether strings are equal
 */
function secureCompare(a, b) {
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Derive key using PBKDF2
 * @param {string|Buffer} password - Password to derive key from
 * @param {string|Buffer} salt - Salt for key derivation
 * @param {number} iterations - Number of iterations
 * @param {number} keyLength - Length of derived key in bytes
 * @param {string} digest - Hash digest algorithm
 * @returns {Buffer} - Derived key
 */
function pbkdf2DeriveKey(password, salt, iterations, keyLength, digest = 'sha256') {
  return crypto.pbkdf2Sync(password, salt, iterations, keyLength, digest);
}

module.exports = {
  generateRandomBytes,
  generateRandomString,
  sha256Hash,
  sha512Hash,
  createHMAC,
  encryptAES,
  decryptAES,
  generateRSAKeyPair,
  encryptWithRSAPublicKey,
  decryptWithRSAPrivateKey,
  createSignature,
  verifySignature,
  generateCSR,
  secureCompare,
  pbkdf2DeriveKey
};