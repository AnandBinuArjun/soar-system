/**
 * UEBA Detector Module
 * Detects insider threats using User Behavior Analytics
 */

const { logEvent } = require('../utils/logger');

/**
 * Analyze user behavior for anomalies
 * @param {Array} userEvents - Array of user events
 * @returns {Array} - Array of anomaly detections
 */
function analyzeUserBehavior(userEvents) {
  const anomalies = [];
  
  // Group events by user
  const userEventsMap = {};
  for (const event of userEvents) {
    if (!userEventsMap[event.user]) {
      userEventsMap[event.user] = [];
    }
    userEventsMap[event.user].push(event);
  }
  
  // Analyze each user's behavior
  for (const [user, events] of Object.entries(userEventsMap)) {
    const userAnomalies = detectBehavioralAnomalies(user, events);
    anomalies.push(...userAnomalies);
  }
  
  return anomalies;
}

/**
 * Detect behavioral anomalies for a specific user
 * @param {string} user - Username
 * @param {Array} events - Array of user events
 * @returns {Array} - Array of anomaly detections
 */
function detectBehavioralAnomalies(user, events) {
  const anomalies = [];
  
  // Calculate baseline behavior patterns
  const baseline = calculateUserBaseline(user, events);
  
  // Check each event against baseline
  for (const event of events) {
    const deviation = calculateBehavioralDeviation(event, baseline);
    
    // If deviation is significant, flag as anomaly
    if (deviation > baseline.threshold) {
      anomalies.push({
        userId: user,
        eventId: event.id,
        eventType: event.type,
        deviation: deviation,
        baseline: baseline,
        severity: calculateAnomalySeverity(deviation, baseline.threshold),
        description: `Anomalous ${event.type} behavior detected for user ${user}`,
        timestamp: event.timestamp
      });
    }
  }
  
  return anomalies;
}

/**
 * Calculate baseline behavior patterns for a user
 * @param {string} user - Username
 * @param {Array} events - Array of user events
 * @returns {Object} - Baseline behavior patterns
 */
function calculateUserBaseline(user, events) {
  // Group events by type
  const eventTypes = {};
  for (const event of events) {
    if (!eventTypes[event.type]) {
      eventTypes[event.type] = [];
    }
    eventTypes[event.type].push(event);
  }
  
  // Calculate statistics for each event type
  const typeStats = {};
  for (const [type, typeEvents] of Object.entries(eventTypes)) {
    // Calculate frequency statistics
    const timePeriods = groupEventsByTime(typeEvents, 3600000); // 1 hour periods
    const counts = Object.values(timePeriods).map(period => period.length);
    const average = counts.reduce((sum, count) => sum + count, 0) / counts.length;
    const variance = counts.reduce((sum, count) => sum + Math.pow(count - average, 2), 0) / counts.length;
    const stdDev = Math.sqrt(variance);
    
    typeStats[type] = {
      average: average,
      stdDev: stdDev,
      threshold: average + (2 * stdDev) // 2 standard deviations above average
    };
  }
  
  // Calculate access time patterns
  const accessTimes = events
    .filter(event => event.type === 'access')
    .map(event => new Date(event.timestamp).getHours());
  
  const timeStats = calculateTimeStatistics(accessTimes);
  
  // Calculate data access patterns
  const dataAccessEvents = events.filter(event => event.type === 'data_access');
  const dataStats = calculateDataAccessStatistics(dataAccessEvents);
  
  return {
    user: user,
    typeStats: typeStats,
    timeStats: timeStats,
    dataStats: dataStats,
    threshold: 2.0 // General threshold for anomaly detection
  };
}

/**
 * Group events by time periods
 * @param {Array} events - Array of events
 * @param {number} periodMs - Period in milliseconds
 * @returns {Object} - Events grouped by time periods
 */
function groupEventsByTime(events, periodMs) {
  const groups = {};
  
  for (const event of events) {
    const timestamp = new Date(event.timestamp).getTime();
    const period = Math.floor(timestamp / periodMs) * periodMs;
    const periodKey = new Date(period).toISOString();
    
    if (!groups[periodKey]) {
      groups[periodKey] = [];
    }
    groups[periodKey].push(event);
  }
  
  return groups;
}

/**
 * Calculate behavioral deviation of an event from baseline
 * @param {Object} event - Event to check
 * @param {Object} baseline - Baseline behavior patterns
 * @returns {number} - Deviation value
 */
function calculateBehavioralDeviation(event, baseline) {
  // Get statistics for this event type
  const typeStats = baseline.typeStats[event.type];
  if (!typeStats) {
    return 0; // No baseline for this event type
  }
  
  // Calculate deviation based on event type frequency
  const deviation = Math.abs(1 - typeStats.average); // Simplified calculation
  
  // Adjust deviation based on time of day if it's an access event
  if (event.type === 'access') {
    const hour = new Date(event.timestamp).getHours();
    const timeDeviation = calculateTimeDeviation(hour, baseline.timeStats);
    return deviation + timeDeviation;
  }
  
  // Adjust deviation based on data access patterns if it's a data access event
  if (event.type === 'data_access') {
    const dataDeviation = calculateDataAccessDeviation(event, baseline.dataStats);
    return deviation + dataDeviation;
  }
  
  return deviation;
}

/**
 * Calculate time statistics
 * @param {Array} accessTimes - Array of access times (hours)
 * @returns {Object} - Time statistics
 */
function calculateTimeStatistics(accessTimes) {
  if (accessTimes.length === 0) {
    return {
      average: 9, // Default to 9 AM
      stdDev: 3,
      normalRange: [6, 18] // 6 AM to 6 PM
    };
  }
  
  const average = accessTimes.reduce((sum, time) => sum + time, 0) / accessTimes.length;
  const variance = accessTimes.reduce((sum, time) => sum + Math.pow(time - average, 2), 0) / accessTimes.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    average: average,
    stdDev: stdDev,
    normalRange: [
      Math.max(0, Math.floor(average - stdDev)),
      Math.min(23, Math.ceil(average + stdDev))
    ]
  };
}

/**
 * Calculate time deviation
 * @param {number} hour - Hour of access
 * @param {Object} timeStats - Time statistics
 * @returns {number} - Time deviation
 */
function calculateTimeDeviation(hour, timeStats) {
  // Check if hour is within normal range
  if (hour >= timeStats.normalRange[0] && hour <= timeStats.normalRange[1]) {
    return 0; // No deviation
  }
  
  // Calculate deviation based on distance from normal range
  if (hour < timeStats.normalRange[0]) {
    return (timeStats.normalRange[0] - hour) / 24;
  } else {
    return (hour - timeStats.normalRange[1]) / 24;
  }
}

/**
 * Calculate data access statistics
 * @param {Array} dataAccessEvents - Array of data access events
 * @returns {Object} - Data access statistics
 */
function calculateDataAccessStatistics(dataAccessEvents) {
  if (dataAccessEvents.length === 0) {
    return {
      averageFileSize: 0,
      averageAccessCount: 0,
      sensitiveFileTypes: ['.key', '.pem', '.cer', '.cert', '.p12', '.pfx']
    };
  }
  
  // Calculate average file size accessed
  const fileSizes = dataAccessEvents
    .filter(event => event.fileSize)
    .map(event => event.fileSize);
  
  const averageFileSize = fileSizes.length > 0 
    ? fileSizes.reduce((sum, size) => sum + size, 0) / fileSizes.length
    : 0;
  
  // Calculate average access count per day
  const timePeriods = groupEventsByTime(dataAccessEvents, 86400000); // 1 day periods
  const dailyCounts = Object.values(timePeriods).map(period => period.length);
  const averageAccessCount = dailyCounts.length > 0
    ? dailyCounts.reduce((sum, count) => sum + count, 0) / dailyCounts.length
    : 0;
  
  return {
    averageFileSize: averageFileSize,
    averageAccessCount: averageAccessCount,
    sensitiveFileTypes: ['.key', '.pem', '.cer', '.cert', '.p12', '.pfx', '.sql', '.db']
  };
}

/**
 * Calculate data access deviation
 * @param {Object} event - Data access event
 * @param {Object} dataStats - Data access statistics
 * @returns {number} - Data access deviation
 */
function calculateDataAccessDeviation(event, dataStats) {
  let deviation = 0;
  
  // Check file size deviation
  if (event.fileSize && dataStats.averageFileSize > 0) {
    const sizeRatio = event.fileSize / dataStats.averageFileSize;
    if (sizeRatio > 3) { // 3x larger than average
      deviation += 0.5;
    }
  }
  
  // Check for sensitive file access
  if (event.fileName) {
    for (const sensitiveType of dataStats.sensitiveFileTypes) {
      if (event.fileName.toLowerCase().endsWith(sensitiveType)) {
        deviation += 1.0;
        break;
      }
    }
  }
  
  // Check for unusual access time (if it's outside normal working hours)
  const hour = new Date(event.timestamp).getHours();
  if (hour < 6 || hour > 18) { // Outside 6 AM - 6 PM
    deviation += 0.3;
  }
  
  return deviation;
}

/**
 * Calculate anomaly severity based on deviation
 * @param {number} deviation - Deviation value
 * @param {number} threshold - Threshold value
 * @returns {string} - Severity level
 */
function calculateAnomalySeverity(deviation, threshold) {
  const ratio = deviation / threshold;
  
  if (ratio > 3) return 'high';
  if (ratio > 2) return 'medium';
  if (ratio > 1) return 'low';
  return 'info';
}

/**
 * Detect privilege escalation attempts
 * @param {Array} events - Array of user events
 * @returns {Array} - Array of privilege escalation detections
 */
function detectPrivilegeEscalation(events) {
  const escalations = [];
  
  // Group events by user
  const userEvents = {};
  for (const event of events) {
    if (!userEvents[event.user]) {
      userEvents[event.user] = [];
    }
    userEvents[event.user].push(event);
  }
  
  // Check each user for privilege escalation patterns
  for (const [user, userEventList] of Object.entries(userEvents)) {
    // Look for rapid role changes
    const roleChangeEvents = userEventList.filter(event => event.type === 'role_change');
    if (roleChangeEvents.length > 1) {
      const timeDiff = new Date(roleChangeEvents[roleChangeEvents.length - 1].timestamp) - 
                      new Date(roleChangeEvents[0].timestamp);
      // If multiple role changes in a short time (less than 1 hour)
      if (timeDiff < 3600000) {
        escalations.push({
          userId: user,
          type: 'rapid_role_changes',
          severity: 'high',
          description: `Multiple role changes detected for user ${user} in short time period`,
          events: roleChangeEvents,
          timestamp: roleChangeEvents[roleChangeEvents.length - 1].timestamp
        });
      }
    }
    
    // Look for access to admin functions by non-admin users
    const nonAdminUsers = [...new Set(userEventList
      .filter(event => event.type === 'access' && event.role !== 'admin')
      .map(event => event.user))];
    
    const adminAccessEvents = userEventList.filter(event => 
      event.type === 'access' && 
      event.function && 
      event.function.includes('admin') &&
      nonAdminUsers.includes(event.user)
    );
    
    if (adminAccessEvents.length > 0) {
      escalations.push({
        userId: user,
        type: 'unauthorized_admin_access',
        severity: 'critical',
        description: `Non-admin user ${user} accessed admin functions`,
        events: adminAccessEvents,
        timestamp: adminAccessEvents[0].timestamp
      });
    }
  }
  
  return escalations;
}

/**
 * Detect data exfiltration attempts
 * @param {Array} events - Array of user events
 * @returns {Array} - Array of data exfiltration detections
 */
function detectDataExfiltration(events) {
  const exfiltrations = [];
  
  // Group events by user
  const userEvents = {};
  for (const event of events) {
    if (!userEvents[event.user]) {
      userEvents[event.user] = [];
    }
    userEvents[event.user].push(event);
  }
  
  // Check each user for data exfiltration patterns
  for (const [user, userEventList] of Object.entries(userEvents)) {
    // Look for large data transfers
    const dataTransferEvents = userEventList.filter(event => 
      event.type === 'data_transfer' && event.size > 10000000 // 10MB
    );
    
    if (dataTransferEvents.length > 3) {
      exfiltrations.push({
        userId: user,
        type: 'large_data_transfers',
        severity: 'high',
        description: `Multiple large data transfers detected for user ${user}`,
        events: dataTransferEvents,
        timestamp: dataTransferEvents[dataTransferEvents.length - 1].timestamp
      });
    }
    
    // Look for transfers to external domains
    const externalTransferEvents = userEventList.filter(event => 
      event.type === 'data_transfer' && 
      event.destination && 
      isExternalDomain(event.destination)
    );
    
    if (externalTransferEvents.length > 0) {
      exfiltrations.push({
        userId: user,
        type: 'external_data_transfer',
        severity: 'critical',
        description: `Data transferred to external domain by user ${user}`,
        events: externalTransferEvents,
        timestamp: externalTransferEvents[0].timestamp
      });
    }
    
    // Look for unusual file access patterns
    const fileAccessEvents = userEventList.filter(event => event.type === 'file_access');
    if (fileAccessEvents.length > 50) { // More than 50 file accesses
      const timeWindow = new Date(fileAccessEvents[fileAccessEvents.length - 1].timestamp) - 
                        new Date(fileAccessEvents[0].timestamp);
      // If many accesses in a short time (less than 10 minutes)
      if (timeWindow < 600000) {
        exfiltrations.push({
          userId: user,
          type: 'bulk_file_access',
          severity: 'medium',
          description: `Unusual bulk file access pattern detected for user ${user}`,
          events: fileAccessEvents,
          timestamp: fileAccessEvents[fileAccessEvents.length - 1].timestamp
        });
      }
    }
  }
  
  return exfiltrations;
}

/**
 * Check if a domain is external
 * @param {string} domain - Domain to check
 * @returns {boolean} - Whether domain is external
 */
function isExternalDomain(domain) {
  // In a real implementation, this would check against a list of internal domains
  // For now, we'll use a simple check
  const internalDomains = ['company.com', 'internal.company.com'];
  return !internalDomains.some(internal => domain.includes(internal));
}

module.exports = {
  analyzeUserBehavior,
  detectBehavioralAnomalies,
  calculateUserBaseline,
  groupEventsByTime,
  calculateBehavioralDeviation,
  calculateTimeStatistics,
  calculateTimeDeviation,
  calculateDataAccessStatistics,
  calculateDataAccessDeviation,
  calculateAnomalySeverity,
  detectPrivilegeEscalation,
  detectDataExfiltration,
  isExternalDomain
};