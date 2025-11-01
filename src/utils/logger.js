/**
 * Logger Module
 * Centralized logging functionality
 */

const winston = require('winston');
const pino = require('pino');

// Create Winston logger
const winstonLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'soar-system' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// If we're not in production, also log to console
if (process.env.NODE_ENV !== 'production') {
  winstonLogger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Create Pino logger as alternative (with fallback for pino-pretty)
let pinoLogger;
try {
  pinoLogger = pino({
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true
      }
    }
  });
} catch (error) {
  // Fallback to basic pino logger if pino-pretty is not available
  pinoLogger = pino({
    level: 'info',
    base: {
      pid: process.pid
    }
  });
  // Log that we're using fallback
  winstonLogger.info('Using fallback pino logger, pino-pretty not available');
}

/**
 * Log an event
 * @param {string} level - Log level (error, warn, info, debug)
 * @param {string} message - Log message
 * @param {Object} metadata - Additional metadata
 */
function logEvent(level, message, metadata = {}) {
  // Normalize level to lowercase for Winston
  const normalizedLevel = level.toLowerCase();
  
  // Valid Winston log levels
  const validLevels = ['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'];
  
  // Use 'info' as default if level is not valid
  const winstonLevel = validLevels.includes(normalizedLevel) ? normalizedLevel : 'info';
  
  // Log with Winston
  winstonLogger.log(winstonLevel, message, metadata);
  
  // Log with Pino (with error handling)
  try {
    // Use same normalized level for Pino
    if (typeof pinoLogger[normalizedLevel] === 'function') {
      pinoLogger[normalizedLevel]({ ...metadata, message });
    } else {
      // Fallback to info level if method doesn't exist
      pinoLogger.info({ ...metadata, message });
    }
  } catch (error) {
    // If pino fails, we still have winston logging
    winstonLogger.debug('Pino logging failed', { error: error.message });
  }
}

/**
 * Log an error
 * @param {string} message - Error message
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 */
function logError(message, error, context = {}) {
  logEvent('error', message, {
    error: error.message,
    stack: error.stack,
    ...context
  });
}

/**
 * Log a security event
 * @param {string} eventType - Type of security event
 * @param {string} description - Event description
 * @param {Object} details - Event details
 */
function logSecurityEvent(eventType, description, details = {}) {
  logEvent('info', `SECURITY: ${description}`, {
    eventType,
    ...details
  });
}

/**
 * Get recent logs
 * @param {number} limit - Number of logs to retrieve
 * @returns {Array} - Recent log entries
 */
function getRecentLogs(limit = 100) {
  // In a real implementation, this would read from log files
  // For now, we'll return mock data
  return [
    {
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'System initialized',
      service: 'soar-system'
    }
  ];
}

/**
 * Search logs by criteria
 * @param {Object} criteria - Search criteria
 * @returns {Array} - Matching log entries
 */
function searchLogs(criteria) {
  // In a real implementation, this would search through log files
  // For now, we'll return mock data
  return [
    {
      timestamp: new Date().toISOString(),
      level: criteria.level || 'info',
      message: 'Log entry matching criteria',
      service: 'soar-system'
    }
  ];
}

module.exports = {
  logEvent,
  logError,
  logSecurityEvent,
  getRecentLogs,
  searchLogs
};