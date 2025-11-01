/**
 * Email Collector Module
 * Collects and analyzes suspicious emails
 */

const { logEvent } = require('../utils/logger');

/**
 * Fetch emails from an email server
 * @param {Object} imapConfig - IMAP configuration
 * @returns {Promise<Array>} - Array of email objects
 */
async function fetchEmails(imapConfig) {
  try {
    logEvent('INFO', `Fetching emails from ${imapConfig.host}`);
    
    // In a real implementation, this would connect to an IMAP server
    // For now, we'll return mock data
    return [
      {
        id: '1',
        from: 'suspicious@example.com',
        to: 'user@company.com',
        subject: 'Urgent: Update your account information',
        body: 'Click here to verify your account: http://suspicious-link.com',
        timestamp: new Date().toISOString(),
        attachments: []
      }
    ];
  } catch (error) {
    logEvent('ERROR', `Failed to fetch emails: ${error.message}`);
    return [];
  }
}

/**
 * Analyze email for phishing indicators
 * @param {Object} email - Email object to analyze
 * @returns {Object} - Analysis results
 */
function analyzeEmail(email) {
  const indicators = [];
  
  // Check for suspicious links
  if (email.body.includes('http://') || email.body.includes('https://')) {
    indicators.push({
      type: 'suspicious_link',
      severity: 'medium',
      description: 'Email contains links'
    });
  }
  
  // Check for urgent language
  if (email.subject.toLowerCase().includes('urgent') || 
      email.subject.toLowerCase().includes('immediate')) {
    indicators.push({
      type: 'urgent_language',
      severity: 'low',
      description: 'Email uses urgent language'
    });
  }
  
  // Check for suspicious sender
  if (email.from.includes('suspicious') || email.from.includes('unknown')) {
    indicators.push({
      type: 'suspicious_sender',
      severity: 'high',
      description: 'Email from suspicious sender'
    });
  }
  
  return {
    emailId: email.id,
    riskScore: calculateRiskScore(indicators),
    indicators: indicators
  };
}

/**
 * Calculate risk score based on indicators
 * @param {Array} indicators - Array of threat indicators
 * @returns {number} - Risk score (0-100)
 */
function calculateRiskScore(indicators) {
  let score = 0;
  
  for (const indicator of indicators) {
    switch (indicator.severity) {
      case 'low':
        score += 10;
        break;
      case 'medium':
        score += 30;
        break;
      case 'high':
        score += 50;
        break;
    }
  }
  
  return Math.min(score, 100);
}

module.exports = {
  fetchEmails,
  analyzeEmail
};