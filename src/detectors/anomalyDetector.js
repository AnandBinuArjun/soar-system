/**
 * Anomaly Detector Module
 * Detects anomalies using statistical methods
 */

const { logEvent } = require('../utils/logger');

/**
 * Detect anomalies in events using statistical methods
 * @param {Array} events - Array of events
 * @returns {Array} - Array of anomaly detections
 */
function detectAnomalies(events) {
  const anomalies = [];
  
  // Group events by type
  const eventGroups = {};
  for (const event of events) {
    const type = event.type || 'unknown';
    if (!eventGroups[type]) {
      eventGroups[type] = [];
    }
    eventGroups[type].push(event);
  }
  
  // Detect anomalies in each group
  for (const [type, groupEvents] of Object.entries(eventGroups)) {
    const anomaliesInGroup = detectAnomaliesInGroup(groupEvents);
    anomalies.push(...anomaliesInGroup);
  }
  
  return anomalies;
}

/**
 * Detect anomalies in a group of events
 * @param {Array} events - Array of events of the same type
 * @returns {Array} - Array of anomaly detections
 */
function detectAnomaliesInGroup(events) {
  const anomalies = [];
  
  // Calculate baseline statistics
  const baseline = calculateBaseline(events);
  
  // Check each event against baseline
  for (const event of events) {
    const deviation = calculateDeviation(event, baseline);
    
    // If deviation is significant, flag as anomaly
    if (deviation > baseline.threshold) {
      anomalies.push({
        eventId: event.id,
        type: event.type,
        deviation: deviation,
        baseline: baseline,
        severity: calculateSeverity(deviation, baseline.threshold),
        description: `Anomalous ${event.type} event detected`
      });
    }
  }
  
  return anomalies;
}

/**
 * Calculate baseline statistics for a group of events
 * @param {Array} events - Array of events
 * @returns {Object} - Baseline statistics
 */
function calculateBaseline(events) {
  // For simplicity, we'll calculate average and standard deviation of event counts per time period
  const timePeriods = groupEventsByTime(events, 3600000); // 1 hour periods
  
  const counts = Object.values(timePeriods).map(period => period.length);
  const average = counts.reduce((sum, count) => sum + count, 0) / counts.length;
  
  const variance = counts.reduce((sum, count) => sum + Math.pow(count - average, 2), 0) / counts.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    average: average,
    stdDev: stdDev,
    threshold: average + (2 * stdDev) // 2 standard deviations above average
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
 * Calculate deviation of an event from baseline
 * @param {Object} event - Event to check
 * @param {Object} baseline - Baseline statistics
 * @returns {number} - Deviation value
 */
function calculateDeviation(event, baseline) {
  // In a real implementation, this would be more complex
  // For now, we'll return a simple deviation calculation
  return Math.abs(event.value - baseline.average);
}

/**
 * Calculate severity based on deviation
 * @param {number} deviation - Deviation value
 * @param {number} threshold - Threshold value
 * @returns {string} - Severity level
 */
function calculateSeverity(deviation, threshold) {
  const ratio = deviation / threshold;
  
  if (ratio > 3) return 'high';
  if (ratio > 2) return 'medium';
  if (ratio > 1) return 'low';
  return 'info';
}

module.exports = {
  detectAnomalies,
  detectAnomaliesInGroup
};