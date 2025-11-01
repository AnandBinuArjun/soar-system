/**
 * Log Collector Module
 * Collects system logs from various sources
 */

const axios = require('axios');
const { logEvent } = require('../utils/logger');

/**
 * Collect system logs from a source
 * @param {Object} source - Log source configuration
 * @returns {Promise<Array>} - Array of log entries
 */
async function collectSystemLogs(source) {
  try {
    logEvent('INFO', `Collecting logs from ${source.type}: ${source.name}`);
    
    switch (source.type) {
      case 'api':
        return await collectFromAPI(source);
      case 'file':
        return await collectFromFile(source);
      case 'syslog':
        return await collectFromSyslog(source);
      default:
        throw new Error(`Unsupported log source type: ${source.type}`);
    }
  } catch (error) {
    logEvent('ERROR', `Failed to collect logs from ${source.name}: ${error.message}`);
    return [];
  }
}

/**
 * Collect logs from an API endpoint
 * @param {Object} source - API source configuration
 * @returns {Promise<Array>} - Array of log entries
 */
async function collectFromAPI(source) {
  try {
    const response = await axios.get(source.endpoint, {
      headers: source.headers || {},
      timeout: source.timeout || 5000
    });
    
    return response.data.logs || response.data;
  } catch (error) {
    throw new Error(`API collection failed: ${error.message}`);
  }
}

/**
 * Collect logs from a file
 * @param {Object} source - File source configuration
 * @returns {Promise<Array>} - Array of log entries
 */
async function collectFromFile(source) {
  // In a real implementation, this would read from actual log files
  // For now, we'll return mock data
  return [
    {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message: 'Sample log entry',
      source: source.name
    }
  ];
}

/**
 * Collect logs from syslog
 * @param {Object} source - Syslog source configuration
 * @returns {Promise<Array>} - Array of log entries
 */
async function collectFromSyslog(source) {
  // In a real implementation, this would connect to a syslog server
  // For now, we'll return mock data
  return [
    {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message: 'Syslog entry',
      source: source.name
    }
  ];
}

/**
 * Collect logs from all configured sources
 * @param {Array} sources - Array of log source configurations
 * @returns {Promise<Array>} - Array of all log entries
 */
async function collectAllLogs(sources) {
  const allLogs = [];
  
  for (const source of sources) {
    try {
      const logs = await collectSystemLogs(source);
      allLogs.push(...logs);
    } catch (error) {
      logEvent('ERROR', `Failed to collect from source ${source.name}: ${error.message}`);
    }
  }
  
  return allLogs;
}

module.exports = {
  collectSystemLogs,
  collectAllLogs
};