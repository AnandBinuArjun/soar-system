/**
 * Rule-Based Detector Module
 * Applies detection rules and pattern matching
 */

const { logEvent } = require('../utils/logger');

/**
 * Match threat indicators in logs
 * @param {Array} logs - Array of log entries
 * @param {Array} indicators - Array of threat indicators
 * @returns {Array} - Array of detected threats
 */
function matchThreatIndicators(logs, indicators) {
  const threats = [];
  
  for (const log of logs) {
    for (const indicator of indicators) {
      // Check if log contains the indicator
      if (log.message && log.message.includes(indicator.pattern)) {
        threats.push({
          logId: log.id || log.timestamp,
          indicator: indicator.name,
          severity: indicator.severity,
          description: indicator.description,
          timestamp: log.timestamp,
          matchedText: indicator.pattern
        });
      }
    }
  }
  
  return threats;
}

/**
 * Detect suspicious login patterns
 * @param {Array} loginEvents - Array of login events
 * @returns {Array} - Array of suspicious login detections
 */
function detectSuspiciousLogins(loginEvents) {
  const detections = [];
  
  // Group logins by user
  const userLogins = {};
  for (const event of loginEvents) {
    if (event.type === 'login') {
      if (!userLogins[event.user]) {
        userLogins[event.user] = [];
      }
      userLogins[event.user].push(event);
    }
  }
  
  // Check for suspicious patterns
  for (const [user, logins] of Object.entries(userLogins)) {
    // Check for failed login attempts
    const failedLogins = logins.filter(login => login.status === 'failed');
    if (failedLogins.length >= 5) {
      detections.push({
        user: user,
        type: 'brute_force',
        severity: 'high',
        description: `Multiple failed login attempts (${failedLogins.length})`,
        events: failedLogins
      });
    }
    
    // Check for logins from multiple countries
    const countries = [...new Set(logins.map(login => login.country))];
    if (countries.length > 3) {
      detections.push({
        user: user,
        type: 'geo_anomaly',
        severity: 'medium',
        description: `Logins from multiple countries (${countries.length})`,
        countries: countries
      });
    }
  }
  
  return detections;
}

/**
 * Detect malware indicators in file hashes
 * @param {Array} fileHashes - Array of file hashes
 * @param {Array} knownMalwareHashes - Array of known malware hashes
 * @returns {Array} - Array of malware detections
 */
function detectMalware(fileHashes, knownMalwareHashes) {
  const detections = [];
  
  for (const file of fileHashes) {
    if (knownMalwareHashes.includes(file.hash)) {
      detections.push({
        fileId: file.id,
        fileName: file.name,
        hash: file.hash,
        type: 'known_malware',
        severity: 'high',
        description: 'File hash matches known malware'
      });
    }
  }
  
  return detections;
}

/**
 * Detect phishing attempts in URLs
 * @param {Array} urls - Array of URLs
 * @param {Array} phishingIndicators - Array of phishing indicators
 * @returns {Array} - Array of phishing detections
 */
function detectPhishingURLs(urls, phishingIndicators) {
  const detections = [];
  
  for (const url of urls) {
    for (const indicator of phishingIndicators) {
      if (url.includes(indicator.pattern)) {
        detections.push({
          url: url,
          indicator: indicator.name,
          severity: indicator.severity,
          description: indicator.description
        });
      }
    }
  }
  
  return detections;
}

module.exports = {
  matchThreatIndicators,
  detectSuspiciousLogins,
  detectMalware,
  detectPhishingURLs
};