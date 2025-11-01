/**
 * Incident Summarizer Module
 * Summarizes security incidents using AI
 */

const { logEvent } = require('../utils/logger');

/**
 * Summarize incident using AI
 * @param {Object} incidentLogs - Incident log data
 * @returns {Promise<Object>} - Summarized incident
 */
async function summarizeIncident(incidentLogs) {
  try {
    logEvent('INFO', `Summarizing incident with ${incidentLogs.length} log entries`);
    
    // In a real implementation, this would use an AI API like OpenAI
    // For now, we'll create a mock summary
    
    const summary = createMockSummary(incidentLogs);
    
    return {
      incidentId: incidentLogs[0]?.incidentId || 'unknown',
      summary: summary,
      keyEvents: extractKeyEvents(incidentLogs),
      threatLevel: assessThreatLevel(incidentLogs),
      recommendedActions: generateRecommendations(incidentLogs)
    };
  } catch (error) {
    logEvent('ERROR', `Failed to summarize incident: ${error.message}`);
    throw error;
  }
}

/**
 * Create mock summary (would use AI in real implementation)
 * @param {Array} logs - Incident logs
 * @returns {string} - Mock summary
 */
function createMockSummary(logs) {
  const eventCount = logs.length;
  const startTime = logs[0]?.timestamp ? new Date(logs[0].timestamp) : new Date();
  const endTime = logs[logs.length - 1]?.timestamp ? new Date(logs[logs.length - 1].timestamp) : new Date();
  const duration = Math.floor((endTime - startTime) / 60000); // in minutes
  
  return `This incident involved ${eventCount} events over ${duration} minutes. The activity started at ${startTime.toLocaleString()} and ended at ${endTime.toLocaleString()}.`;
}

/**
 * Extract key events from logs
 * @param {Array} logs - Incident logs
 * @returns {Array} - Key events
 */
function extractKeyEvents(logs) {
  // In a real implementation, this would use AI to identify important events
  // For now, we'll return the first and last few events
  
  if (logs.length <= 6) {
    return logs;
  }
  
  return [
    ...logs.slice(0, 3),
    ...logs.slice(-3)
  ];
}

/**
 * Assess threat level from logs
 * @param {Array} logs - Incident logs
 * @returns {string} - Threat level
 */
function assessThreatLevel(logs) {
  // Count high severity events
  const highSeverityCount = logs.filter(log => 
    log.severity === 'high' || log.severity === 'critical'
  ).length;
  
  // Count medium severity events
  const mediumSeverityCount = logs.filter(log => 
    log.severity === 'medium'
  ).length;
  
  // Determine threat level based on counts
  if (highSeverityCount > 3) {
    return 'critical';
  } else if (highSeverityCount > 0 || mediumSeverityCount > 5) {
    return 'high';
  } else if (mediumSeverityCount > 2) {
    return 'medium';
  } else {
    return 'low';
  }
}

/**
 * Generate recommended actions
 * @param {Array} logs - Incident logs
 * @returns {Array} - Recommended actions
 */
function generateRecommendations(logs) {
  const recommendations = [];
  
  // Check for common threat patterns
  const hasFailedLogins = logs.some(log => 
    log.eventType === 'login' && log.status === 'failed'
  );
  
  const hasSuspiciousNetwork = logs.some(log => 
    log.eventType === 'network' && log.suspicious
  );
  
  const hasMalwareDetection = logs.some(log => 
    log.eventType === 'malware' && log.detected
  );
  
  // Generate recommendations based on patterns
  if (hasFailedLogins) {
    recommendations.push({
      action: 'review_accounts',
      description: 'Review accounts with failed login attempts',
      priority: 'high'
    });
  }
  
  if (hasSuspiciousNetwork) {
    recommendations.push({
      action: 'network_investigation',
      description: 'Investigate suspicious network activity',
      priority: 'high'
    });
  }
  
  if (hasMalwareDetection) {
    recommendations.push({
      action: 'malware_removal',
      description: 'Remove detected malware from affected systems',
      priority: 'critical'
    });
  }
  
  // Generic recommendations
  recommendations.push({
    action: 'update_threat_intel',
    description: 'Update threat intelligence feeds',
    priority: 'medium'
  });
  
  recommendations.push({
    action: 'review_policies',
    description: 'Review security policies and procedures',
    priority: 'low'
  });
  
  return recommendations;
}

module.exports = {
  summarizeIncident,
  createMockSummary,
  extractKeyEvents,
  assessThreatLevel,
  generateRecommendations
};