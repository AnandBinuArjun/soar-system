/**
 * Honeypot Collector Module
 * Collects and analyzes data from honeypots
 */

const { logEvent } = require('../utils/logger');

/**
 * Collect data from honeypots
 * @param {Array} honeypotConfigs - Array of honeypot configurations
 * @returns {Promise<Array>} - Array of honeypot events
 */
async function collectHoneypotData(honeypotConfigs) {
  try {
    logEvent('INFO', `Collecting data from ${honeypotConfigs.length} honeypots`);
    
    const allEvents = [];
    
    for (const config of honeypotConfigs) {
      try {
        const events = await collectFromHoneypot(config);
        allEvents.push(...events);
      } catch (error) {
        logEvent('ERROR', `Failed to collect data from honeypot ${config.name}: ${error.message}`);
      }
    }
    
    logEvent('INFO', `Collected ${allEvents.length} events from honeypots`);
    
    return allEvents;
  } catch (error) {
    logEvent('ERROR', `Honeypot data collection failed: ${error.message}`);
    return [];
  }
}

/**
 * Collect data from a specific honeypot
 * @param {Object} config - Honeypot configuration
 * @returns {Promise<Array>} - Array of events from this honeypot
 */
async function collectFromHoneypot(config) {
  // In a real implementation, this would connect to an actual honeypot
  // For now, we'll return mock data
  
  switch (config.type) {
    case 'ssh':
      return await collectSSHEvents(config);
    case 'http':
      return await collectHTTPEvents(config);
    case 'ftp':
      return await collectFTPEvents(config);
    default:
      return [];
  }
}

/**
 * Collect SSH honeypot events
 * @param {Object} config - SSH honeypot configuration
 * @returns {Promise<Array>} - Array of SSH events
 */
async function collectSSHEvents(config) {
  // In a real implementation, this would connect to an SSH honeypot
  // For now, we'll return mock data
  
  return [
    {
      id: 'ssh-001',
      type: 'ssh',
      honeypot: config.name,
      eventType: 'login_attempt',
      sourceIP: '192.168.1.100',
      sourcePort: 54321,
      username: 'admin',
      password: 'password123',
      timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
      userAgent: 'SSH-2.0-OpenSSH_7.9',
      success: false
    },
    {
      id: 'ssh-002',
      type: 'ssh',
      honeypot: config.name,
      eventType: 'login_attempt',
      sourceIP: '10.0.0.50',
      sourcePort: 54322,
      username: 'root',
      password: 'toor',
      timestamp: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
      userAgent: 'SSH-2.0-OpenSSH_7.9',
      success: false
    }
  ];
}

/**
 * Collect HTTP honeypot events
 * @param {Object} config - HTTP honeypot configuration
 * @returns {Promise<Array>} - Array of HTTP events
 */
async function collectHTTPEvents(config) {
  // In a real implementation, this would connect to an HTTP honeypot
  // For now, we'll return mock data
  
  return [
    {
      id: 'http-001',
      type: 'http',
      honeypot: config.name,
      eventType: 'request',
      sourceIP: '192.168.1.101',
      sourcePort: 54323,
      method: 'GET',
      path: '/admin',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      timestamp: new Date(Date.now() - 900000).toISOString(), // 15 minutes ago
      responseCode: 401
    },
    {
      id: 'http-002',
      type: 'http',
      honeypot: config.name,
      eventType: 'request',
      sourceIP: '10.0.0.51',
      sourcePort: 54324,
      method: 'POST',
      path: '/wp-login.php',
      userAgent: 'Mozilla/5.0 (compatible; MSIE 9.0; Windows NT 6.1; Trident/5.0)',
      timestamp: new Date(Date.now() - 1200000).toISOString(), // 20 minutes ago
      responseCode: 401
    }
  ];
}

/**
 * Collect FTP honeypot events
 * @param {Object} config - FTP honeypot configuration
 * @returns {Promise<Array>} - Array of FTP events
 */
async function collectFTPEvents(config) {
  // In a real implementation, this would connect to an FTP honeypot
  // For now, we'll return mock data
  
  return [
    {
      id: 'ftp-001',
      type: 'ftp',
      honeypot: config.name,
      eventType: 'login_attempt',
      sourceIP: '192.168.1.102',
      sourcePort: 54325,
      username: 'anonymous',
      password: 'user@example.com',
      timestamp: new Date(Date.now() - 1500000).toISOString(), // 25 minutes ago
      command: 'USER',
      success: true
    }
  ];
}

/**
 * Analyze honeypot events for attacker behavior
 * @param {Array} events - Array of honeypot events
 * @returns {Array} - Array of attacker behavior detections
 */
function analyzeHoneypotEvents(events) {
  const detections = [];
  
  // Group events by source IP
  const eventsByIP = {};
  for (const event of events) {
    if (!eventsByIP[event.sourceIP]) {
      eventsByIP[event.sourceIP] = [];
    }
    eventsByIP[event.sourceIP].push(event);
  }
  
  // Analyze each source IP for attacker behavior
  for (const [sourceIP, ipEvents] of Object.entries(eventsByIP)) {
    const behavior = detectAttackerBehavior(sourceIP, ipEvents);
    if (behavior.threatLevel === 'high' || behavior.threatLevel === 'critical') {
      detections.push({
        sourceIP: sourceIP,
        behavior: behavior,
        events: ipEvents,
        timestamp: new Date().toISOString()
      });
    }
  }
  
  return detections;
}

/**
 * Detect attacker behavior from honeypot events
 * @param {string} sourceIP - Source IP address
 * @param {Array} events - Array of events from this IP
 * @returns {Object} - Attacker behavior analysis
 */
function detectAttackerBehavior(sourceIP, events) {
  const analysis = {
    threatLevel: 'low',
    indicators: [],
    attackPatterns: [],
    recommendedActions: []
  };
  
  // Check for brute force attempts
  const loginEvents = events.filter(event => event.eventType === 'login_attempt');
  if (loginEvents.length > 5) {
    analysis.threatLevel = 'high';
    analysis.indicators.push({
      type: 'brute_force',
      count: loginEvents.length,
      description: `Multiple login attempts (${loginEvents.length}) from ${sourceIP}`
    });
    analysis.attackPatterns.push('brute_force');
  }
  
  // Check for automated scanning
  const httpEvents = events.filter(event => event.type === 'http');
  if (httpEvents.length > 10) {
    analysis.threatLevel = 'high';
    analysis.indicators.push({
      type: 'automated_scanning',
      count: httpEvents.length,
      description: `Multiple HTTP requests (${httpEvents.length}) from ${sourceIP}`
    });
    analysis.attackPatterns.push('automated_scanning');
  }
  
  // Check for known malicious user agents
  const maliciousUserAgents = [
    'sqlmap', 'nikto', 'nessus', 'nmap', 'masscan'
  ];
  
  for (const event of events) {
    if (event.userAgent) {
      for (const maliciousUA of maliciousUserAgents) {
        if (event.userAgent.toLowerCase().includes(maliciousUA)) {
          analysis.threatLevel = 'critical';
          analysis.indicators.push({
            type: 'malicious_user_agent',
            userAgent: event.userAgent,
            description: `Known malicious user agent detected: ${maliciousUA}`
          });
          analysis.attackPatterns.push('automated_attack_tool');
          break;
        }
      }
    }
  }
  
  // Check for suspicious paths
  const suspiciousPaths = [
    '/admin', '/wp-admin', '/wp-login.php', '/joomla', '/administrator',
    '/phpmyadmin', '/admin.php', '/login.php', '/config.php'
  ];
  
  for (const event of httpEvents) {
    for (const path of suspiciousPaths) {
      if (event.path && event.path.includes(path)) {
        analysis.indicators.push({
          type: 'suspicious_path_access',
          path: event.path,
          description: `Access to suspicious path: ${path}`
        });
        
        // Increase threat level if multiple suspicious paths accessed
        if (analysis.indicators.filter(i => i.type === 'suspicious_path_access').length > 2) {
          analysis.threatLevel = 'high';
          analysis.attackPatterns.push('targeted_attack');
        }
        break;
      }
    }
  }
  
  // Set recommended actions based on threat level
  if (analysis.threatLevel === 'critical') {
    analysis.recommendedActions.push('block_ip');
    analysis.recommendedActions.push('immediate_investigation');
    analysis.recommendedActions.push('alert_security_team');
  } else if (analysis.threatLevel === 'high') {
    analysis.recommendedActions.push('monitor_ip');
    analysis.recommendedActions.push('investigation');
  }
  
  return analysis;
}

/**
 * Get honeypot statistics
 * @param {Array} events - Array of honeypot events
 * @returns {Object} - Honeypot statistics
 */
function getHoneypotStats(events) {
  const stats = {
    totalEvents: events.length,
    byType: {},
    byHoneypot: {},
    bySourceIP: {},
    attackSources: []
  };
  
  for (const event of events) {
    // Count by event type
    if (!stats.byType[event.type]) {
      stats.byType[event.type] = 0;
    }
    stats.byType[event.type]++;
    
    // Count by honeypot
    if (!stats.byHoneypot[event.honeypot]) {
      stats.byHoneypot[event.honeypot] = 0;
    }
    stats.byHoneypot[event.honeypot]++;
    
    // Count by source IP
    if (!stats.bySourceIP[event.sourceIP]) {
      stats.bySourceIP[event.sourceIP] = 0;
    }
    stats.bySourceIP[event.sourceIP]++;
    
    // Track unique attack sources
    if (!stats.attackSources.includes(event.sourceIP)) {
      stats.attackSources.push(event.sourceIP);
    }
  }
  
  return stats;
}

/**
 * Filter events by time range
 * @param {Array} events - Array of honeypot events
 * @param {Date} startTime - Start time
 * @param {Date} endTime - End time
 * @returns {Array} - Filtered events
 */
function filterEventsByTimeRange(events, startTime, endTime) {
  return events.filter(event => {
    const eventTime = new Date(event.timestamp);
    return eventTime >= startTime && eventTime <= endTime;
  });
}

/**
 * Filter events by source IP
 * @param {Array} events - Array of honeypot events
 * @param {string} sourceIP - Source IP to filter by
 * @returns {Array} - Filtered events
 */
function filterEventsBySourceIP(events, sourceIP) {
  return events.filter(event => event.sourceIP === sourceIP);
}

module.exports = {
  collectHoneypotData,
  collectFromHoneypot,
  collectSSHEvents,
  collectHTTPEvents,
  collectFTPEvents,
  analyzeHoneypotEvents,
  detectAttackerBehavior,
  getHoneypotStats,
  filterEventsByTimeRange,
  filterEventsBySourceIP
};