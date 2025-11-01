/**
 * Dark Web Monitor Module
 * Monitors dark web sources for mentions of company assets
 */

const axios = require('axios');
const { logEvent } = require('../utils/logger');

/**
 * Monitor dark web for company asset mentions
 * @param {Object} config - Dark web monitoring configuration
 * @returns {Promise<Array>} - Array of dark web mentions
 */
async function monitorDarkWeb(config) {
  try {
    logEvent('INFO', 'Starting dark web monitoring');
    
    const mentions = [];
    
    // Monitor various dark web sources
    const sources = config.sources || ['pastebin', 'darknet forums', 'social media'];
    
    for (const source of sources) {
      try {
        const sourceMentions = await monitorSource(source, config);
        mentions.push(...sourceMentions);
      } catch (error) {
        logEvent('ERROR', `Failed to monitor source ${source}: ${error.message}`);
      }
    }
    
    logEvent('INFO', `Dark web monitoring completed, found ${mentions.length} mentions`);
    
    return mentions;
  } catch (error) {
    logEvent('ERROR', `Dark web monitoring failed: ${error.message}`);
    return [];
  }
}

/**
 * Monitor a specific dark web source
 * @param {string} source - Source to monitor
 * @param {Object} config - Monitoring configuration
 * @returns {Promise<Array>} - Array of mentions from this source
 */
async function monitorSource(source, config) {
  // In a real implementation, this would connect to actual dark web monitoring services
  // For now, we'll return mock data
  
  switch (source) {
    case 'pastebin':
      return await monitorPastebin(config);
    case 'darknet forums':
      return await monitorDarknetForums(config);
    case 'social media':
      return await monitorSocialMedia(config);
    default:
      return [];
  }
}

/**
 * Monitor Pastebin for company asset mentions
 * @param {Object} config - Monitoring configuration
 * @returns {Promise<Array>} - Array of Pastebin mentions
 */
async function monitorPastebin(config) {
  // In a real implementation, this would connect to the Pastebin API or scrape pastes
  // For now, we'll return mock data
  
  return [
    {
      id: 'paste-001',
      source: 'pastebin',
      url: 'https://pastebin.com/abc123',
      title: 'Company credentials',
      content: 'Found some company credentials here...',
      timestamp: new Date().toISOString(),
      relevance: 0.85
    }
  ];
}

/**
 * Monitor darknet forums for company asset mentions
 * @param {Object} config - Monitoring configuration
 * @returns {Promise<Array>} - Array of forum mentions
 */
async function monitorDarknetForums(config) {
  // In a real implementation, this would connect to darknet forums (through TOR, etc.)
  // For now, we'll return mock data
  
  return [
    {
      id: 'forum-001',
      source: 'darknet forums',
      url: 'http://forum.darknet/xyz789',
      title: 'Stolen company data for sale',
      content: 'Selling stolen data from Company Inc...',
      timestamp: new Date().toISOString(),
      relevance: 0.92
    }
  ];
}

/**
 * Monitor social media for company asset mentions
 * @param {Object} config - Monitoring configuration
 * @returns {Promise<Array>} - Array of social media mentions
 */
async function monitorSocialMedia(config) {
  // In a real implementation, this would connect to social media APIs
  // For now, we'll return mock data
  
  return [
    {
      id: 'social-001',
      source: 'twitter',
      url: 'https://twitter.com/user/status/123456',
      content: 'Working at Company Inc and found this interesting vulnerability...',
      timestamp: new Date().toISOString(),
      relevance: 0.75
    }
  ];
}

/**
 * Analyze dark web mention for threat level
 * @param {Object} mention - Dark web mention
 * @returns {Object} - Threat analysis
 */
function analyzeMention(mention) {
  const analysis = {
    threatLevel: 'low',
    indicators: [],
    recommendedActions: []
  };
  
  // Check for sensitive keywords
  const sensitiveKeywords = [
    'password', 'credential', 'login', 'username', 'database', 
    'exploit', 'vulnerability', 'breach', 'leak', 'stolen'
  ];
  
  let sensitiveCount = 0;
  for (const keyword of sensitiveKeywords) {
    if (mention.content.toLowerCase().includes(keyword)) {
      sensitiveCount++;
      analysis.indicators.push({
        type: 'sensitive_keyword',
        keyword: keyword,
        description: `Mention contains sensitive keyword: ${keyword}`
      });
    }
  }
  
  // Determine threat level based on sensitive keyword count and relevance
  if (sensitiveCount > 3 || mention.relevance > 0.9) {
    analysis.threatLevel = 'critical';
    analysis.recommendedActions.push('immediate_investigation');
    analysis.recommendedActions.push('credential_reset');
  } else if (sensitiveCount > 1 || mention.relevance > 0.7) {
    analysis.threatLevel = 'high';
    analysis.recommendedActions.push('investigation');
    analysis.recommendedActions.push('monitoring');
  } else if (sensitiveCount > 0 || mention.relevance > 0.5) {
    analysis.threatLevel = 'medium';
    analysis.recommendedActions.push('monitoring');
  }
  
  return analysis;
}

/**
 * Get dark web monitoring statistics
 * @param {Array} mentions - Array of dark web mentions
 * @returns {Object} - Monitoring statistics
 */
function getMonitoringStats(mentions) {
  const stats = {
    totalMentions: mentions.length,
    bySource: {},
    byThreatLevel: {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    },
    byTime: {}
  };
  
  for (const mention of mentions) {
    // Count by source
    if (!stats.bySource[mention.source]) {
      stats.bySource[mention.source] = 0;
    }
    stats.bySource[mention.source]++;
    
    // Count by threat level
    stats.byThreatLevel[mention.threatLevel]++;
    
    // Count by time (group by day)
    const date = new Date(mention.timestamp).toISOString().split('T')[0];
    if (!stats.byTime[date]) {
      stats.byTime[date] = 0;
    }
    stats.byTime[date]++;
  }
  
  return stats;
}

/**
 * Filter mentions by threat level
 * @param {Array} mentions - Array of dark web mentions
 * @param {string} minThreatLevel - Minimum threat level to include
 * @returns {Array} - Filtered mentions
 */
function filterMentionsByThreatLevel(mentions, minThreatLevel) {
  const threatLevels = ['low', 'medium', 'high', 'critical'];
  const minLevelIndex = threatLevels.indexOf(minThreatLevel);
  
  if (minLevelIndex === -1) {
    return mentions; // Invalid threat level, return all mentions
  }
  
  return mentions.filter(mention => {
    const mentionLevelIndex = threatLevels.indexOf(mention.threatLevel);
    return mentionLevelIndex >= minLevelIndex;
  });
}

/**
 * Search mentions by keyword
 * @param {Array} mentions - Array of dark web mentions
 * @param {string} keyword - Keyword to search for
 * @returns {Array} - Matching mentions
 */
function searchMentions(mentions, keyword) {
  return mentions.filter(mention => 
    mention.content.toLowerCase().includes(keyword.toLowerCase()) ||
    (mention.title && mention.title.toLowerCase().includes(keyword.toLowerCase()))
  );
}

module.exports = {
  monitorDarkWeb,
  monitorSource,
  monitorPastebin,
  monitorDarknetForums,
  monitorSocialMedia,
  analyzeMention,
  getMonitoringStats,
  filterMentionsByThreatLevel,
  searchMentions
};