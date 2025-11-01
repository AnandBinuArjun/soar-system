/**
 * Authentication Module
 * Handles user authentication and authorization
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { logEvent } = require('./logger');

// JWT secret (in production, use environment variables)
const JWT_SECRET = process.env.JWT_SECRET || 'soar-system-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// Mock user database (in production, use a real database)
const users = [
  {
    id: 1,
    username: 'admin',
    password: '$2b$10$rVv67Q1T6A5J6.6vJ8xO7u7D1G1G1G1G1G1G1G1G1G1G1G1G1G1G1', // 'password' hashed
    role: 'administrator',
    department: 'Security',
    permissions: ['read', 'write', 'execute', 'admin'],
    roles: ['admin', 'analyst', 'viewer']
  },
  {
    id: 2,
    username: 'analyst',
    password: '$2b$10$rVv67Q1T6A5J6.6vJ8xO7u7D1G1G1G1G1G1G1G1G1G1G1G1G1G1G1', // 'password' hashed
    role: 'analyst',
    department: 'Security',
    permissions: ['read', 'write'],
    roles: ['analyst', 'viewer']
  },
  {
    id: 3,
    username: 'viewer',
    password: '$2b$10$rVv67Q1T6A5J6.6vJ8xO7u7D1G1G1G1G1G1G1G1G1G1G1G1G1G1G1', // 'password' hashed
    role: 'viewer',
    department: 'IT',
    permissions: ['read'],
    roles: ['viewer']
  }
];

/**
 * Authenticate user with username and password
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {Promise<Object>} - Authentication result
 */
async function authenticateUser(username, password) {
  try {
    logEvent('INFO', `Authenticating user: ${username}`);
    
    // Find user in mock database
    const user = users.find(u => u.username === username);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        username: user.username, 
        role: user.role,
        department: user.department,
        permissions: user.permissions,
        roles: user.roles
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    logEvent('INFO', `User authenticated successfully: ${username}`);
    
    return {
      success: true,
      token: token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions
      }
    };
  } catch (error) {
    logEvent('ERROR', `Authentication failed for ${username}: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {Object} - Verification result
 */
function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return {
      valid: true,
      user: decoded
    };
  } catch (error) {
    return {
      valid: false,
      error: error.message
    };
  }
}

/**
 * Check if user has permission
 * @param {Object} user - User object from JWT
 * @param {string} permission - Permission to check
 * @returns {boolean} - Whether user has permission
 */
function hasPermission(user, permission) {
  if (!user || !user.permissions) {
    return false;
  }
  
  // Admin users have all permissions
  if (user.role === 'administrator') {
    return true;
  }
  
  return user.permissions.includes(permission);
}

/**
 * Check if user has role
 * @param {Object} user - User object from JWT
 * @param {string} role - Role to check
 * @returns {boolean} - Whether user has role
 */
function hasRole(user, role) {
  if (!user) return false;

  // If user has roles array, check membership
  if (user.roles && Array.isArray(user.roles)) {
    return user.roles.includes(role);
  }

  // Fallback to singular role field
  if (user.role) {
    return user.role === role;
  }

  return false;
}

/**
 * Check if user has any of the specified roles
 * @param {Object} user - User object from JWT
 * @param {Array} roles - Roles to check
 * @returns {boolean} - Whether user has any of the roles
 */
function hasAnyRole(user, roles) {
  if (!user || !user.roles) {
    return false;
  }
  
  return roles.some(role => user.roles.includes(role));
}

/**
 * Check if user has all of the specified roles
 * @param {Object} user - User object from JWT
 * @param {Array} roles - Roles to check
 * @returns {boolean} - Whether user has all of the roles
 */
function hasAllRoles(user, roles) {
  if (!user || !user.roles) {
    return false;
  }
  
  return roles.every(role => user.roles.includes(role));
}

/**
 * Get user's department
 * @param {Object} user - User object from JWT
 * @returns {string|null} - User's department
 */
function getUserDepartment(user) {
  return user && user.department ? user.department : null;
}

/**
 * Check if user has role
 * @param {Object} user - User object from JWT
 * @param {string} role - Role to check
 * @returns {boolean} - Whether user has role
 */
// NOTE: Duplicate hasRole removed; consolidated implementation above.

/**
 * Hash password
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Change user password
 * @param {string} username - Username
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} - Password change result
 */
async function changePassword(username, currentPassword, newPassword) {
  try {
    // Authenticate with current password
    const authResult = await authenticateUser(username, currentPassword);
    if (!authResult.success) {
      throw new Error('Current password is incorrect');
    }
    
    // Find user
    const userIndex = users.findIndex(u => u.username === username);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    // Hash new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update password
    users[userIndex].password = hashedPassword;
    
    logEvent('INFO', `Password changed successfully for user: ${username}`);
    
    return {
      success: true,
      message: 'Password changed successfully'
    };
  } catch (error) {
    logEvent('ERROR', `Password change failed for ${username}: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate API key for user
 * @param {Object} user - User object
 * @param {Object} permissions - API key permissions
 * @returns {string} - Generated API key
 */
function generateAPIKey(user, permissions = {}) {
  const apiKey = jwt.sign(
    {
      userId: user.id,
      username: user.username,
      type: 'api_key',
      permissions: permissions
    },
    JWT_SECRET,
    { expiresIn: '1y' } // API keys expire in 1 year
  );
  
  return apiKey;
}

/**
 * Verify API key
 * @param {string} apiKey - API key to verify
 * @returns {Object} - Verification result
 */
function verifyAPIKey(apiKey) {
  try {
    const decoded = jwt.verify(apiKey, JWT_SECRET);
    
    // Check if it's an API key
    if (decoded.type !== 'api_key') {
      return {
        valid: false,
        error: 'Invalid API key'
      };
    }
    
    return {
      valid: true,
      user: decoded
    };
  } catch (error) {
    return {
      valid: false,
      error: error.message
    };
  }
}

module.exports = {
  authenticateUser,
  verifyToken,
  hasPermission,
  hasRole,
  hashPassword,
  changePassword,
  generateAPIKey,
  verifyAPIKey
};