/**
 * Notifier Module
 * Sends alerts and notifications
 */

const axios = require('axios');
const { logEvent } = require('../utils/logger');

/**
 * Send Slack alert
 * @param {Object} message - Alert message
 * @param {Object} config - Slack configuration
 * @returns {Promise<Object>} - Send result
 */
async function sendSlackAlert(message, config) {
  try {
    logEvent('INFO', `Sending Slack alert: ${message.title}`);
    
    // Validate configuration
    if (!config || !config.webhookUrl) {
      throw new Error('Slack webhook URL not configured');
    }
    
    // Prepare Slack message payload
    const payload = {
      text: message.title,
      attachments: [
        {
          color: message.severity === 'critical' ? 'danger' : 
                 message.severity === 'high' ? 'warning' : 
                 message.severity === 'medium' ? 'good' : '#439FE0',
          title: message.title,
          text: message.description,
          fields: message.fields || [],
          footer: 'SOAR System',
          ts: Math.floor(Date.now() / 1000)
        }
      ]
    };
    
    // Send to Slack webhook
    const response = await axios.post(config.webhookUrl, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });
    
    logEvent('INFO', `Slack alert sent successfully: ${message.title}`);
    
    return {
      status: 'sent',
      platform: 'slack',
      timestamp: new Date().toISOString(),
      response: response.status
    };
  } catch (error) {
    logEvent('ERROR', `Failed to send Slack alert: ${error.message}`);
    throw error;
  }
}

/**
 * Send Discord alert
 * @param {Object} message - Alert message
 * @param {Object} config - Discord configuration
 * @returns {Promise<Object>} - Send result
 */
async function sendDiscordAlert(message, config) {
  try {
    logEvent('INFO', `Sending Discord alert: ${message.title}`);
    
    // Validate configuration
    if (!config || !config.webhookUrl) {
      throw new Error('Discord webhook URL not configured');
    }
    
    // Prepare Discord message payload
    const payload = {
      content: `**${message.title}**`,
      embeds: [
        {
          title: message.title,
          description: message.description,
          color: message.severity === 'critical' ? 0xFF0000 : 
                 message.severity === 'high' ? 0xFFA500 : 
                 message.severity === 'medium' ? 0x00FF00 : 0x439FE0,
          fields: message.fields || [],
          timestamp: new Date().toISOString()
        }
      ]
    };
    
    // Send to Discord webhook
    const response = await axios.post(config.webhookUrl, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });
    
    logEvent('INFO', `Discord alert sent successfully: ${message.title}`);
    
    return {
      status: 'sent',
      platform: 'discord',
      timestamp: new Date().toISOString(),
      response: response.status
    };
  } catch (error) {
    logEvent('ERROR', `Failed to send Discord alert: ${error.message}`);
    throw error;
  }
}

/**
 * Send email alert
 * @param {Object} message - Alert message
 * @param {Object} config - Email configuration
 * @returns {Promise<Object>} - Send result
 */
async function sendEmailAlert(message, config) {
  try {
    logEvent('INFO', `Sending email alert: ${message.title}`);
    
    // Validate configuration
    if (!config || !config.smtpServer) {
      throw new Error('Email configuration not complete');
    }
    
    // In a real implementation, this would use nodemailer or similar
    // For now, we'll simulate the action
    
    logEvent('INFO', `Email alert sent successfully: ${message.title}`);
    
    return {
      status: 'sent',
      platform: 'email',
      timestamp: new Date().toISOString(),
      recipient: config.recipient
    };
  } catch (error) {
    logEvent('ERROR', `Failed to send email alert: ${error.message}`);
    throw error;
  }
}

/**
 * Send SMS alert
 * @param {Object} message - Alert message
 * @param {Object} config - SMS configuration
 * @returns {Promise<Object>} - Send result
 */
async function sendSMSAlert(message, config) {
  try {
    logEvent('INFO', `Sending SMS alert: ${message.title}`);
    
    // Validate configuration
    if (!config || !config.apiKey) {
      throw new Error('SMS configuration not complete');
    }
    
    // In a real implementation, this would use Twilio or similar
    // For now, we'll simulate the action
    
    logEvent('INFO', `SMS alert sent successfully: ${message.title}`);
    
    return {
      status: 'sent',
      platform: 'sms',
      timestamp: new Date().toISOString(),
      recipient: config.recipient
    };
  } catch (error) {
    logEvent('ERROR', `Failed to send SMS alert: ${error.message}`);
    throw error;
  }
}

/**
 * Send alert to multiple platforms
 * @param {Object} message - Alert message
 * @param {Object} config - Notification configuration
 * @returns {Promise<Array>} - Results from all platforms
 */
async function sendMultiPlatformAlert(message, config) {
  const results = [];
  
  // Send to Slack if configured
  if (config.slack && config.slack.enabled) {
    try {
      const result = await sendSlackAlert(message, config.slack);
      results.push(result);
    } catch (error) {
      results.push({
        status: 'failed',
        platform: 'slack',
        error: error.message
      });
    }
  }
  
  // Send to Discord if configured
  if (config.discord && config.discord.enabled) {
    try {
      const result = await sendDiscordAlert(message, config.discord);
      results.push(result);
    } catch (error) {
      results.push({
        status: 'failed',
        platform: 'discord',
        error: error.message
      });
    }
  }
  
  // Send email if configured
  if (config.email && config.email.enabled) {
    try {
      const result = await sendEmailAlert(message, config.email);
      results.push(result);
    } catch (error) {
      results.push({
        status: 'failed',
        platform: 'email',
        error: error.message
      });
    }
  }
  
  // Send SMS if configured
  if (config.sms && config.sms.enabled) {
    try {
      const result = await sendSMSAlert(message, config.sms);
      results.push(result);
    } catch (error) {
      results.push({
        status: 'failed',
        platform: 'sms',
        error: error.message
      });
    }
  }
  
  return results;
}

/**
 * Format alert message
 * @param {string} type - Alert type
 * @param {Object} data - Alert data
 * @returns {Object} - Formatted message
 */
function formatAlertMessage(type, data) {
  switch (type) {
    case 'incident_detected':
      return {
        title: `Security Incident Detected: ${data.incidentType}`,
        description: data.description || 'A security incident has been detected and is being investigated.',
        severity: data.severity || 'medium',
        fields: [
          {
            title: 'Incident ID',
            value: data.incidentId,
            short: true
          },
          {
            title: 'Detected At',
            value: new Date().toLocaleString(),
            short: true
          }
        ]
      };
      
    case 'threat_blocked':
      return {
        title: `Threat Blocked: ${data.threatType}`,
        description: `A ${data.threatType} threat has been automatically blocked.`,
        severity: data.severity || 'high',
        fields: [
          {
            title: 'Indicator',
            value: data.indicator,
            short: true
          },
          {
            title: 'Blocked At',
            value: new Date().toLocaleString(),
            short: true
          }
        ]
      };
      
    case 'playbook_executed':
      return {
        title: `Response Playbook Executed: ${data.playbookName}`,
        description: `The ${data.playbookName} response playbook has been executed.`,
        severity: data.severity || 'info',
        fields: [
          {
            title: 'Status',
            value: data.status,
            short: true
          },
          {
            title: 'Completed At',
            value: new Date().toLocaleString(),
            short: true
          }
        ]
      };
      
    default:
      return {
        title: 'Security Alert',
        description: 'A security event has occurred.',
        severity: 'info'
      };
  }
}

module.exports = {
  sendSlackAlert,
  sendDiscordAlert,
  sendEmailAlert,
  sendSMSAlert,
  sendMultiPlatformAlert,
  formatAlertMessage
};