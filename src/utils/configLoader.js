/**
 * Configuration Loader Module
 * Loads and manages system configuration
 */

const fs = require('fs').promises;
const path = require('path');
const { logEvent } = require('./logger');

// Default configuration
const DEFAULT_CONFIG = {
  collectors: {
    log: {
      enabled: true,
      sources: []
    },
    email: {
      enabled: true,
      imap: {}
    },
    threatFeed: {
      enabled: true,
      sources: ['virustotal', 'abuseipdb', 'otx']
    },
    network: {
      enabled: true,
      interfaces: []
    },
    darkWeb: {
      enabled: true,
      sources: ["pastebin", "darknet forums", "social media"],
      keywords: ["company.com", "credentials", "password"]
    },
    honeypot: {
      enabled: true,
      configs: [
        {
          name: "ssh-honeypot-01",
          type: "ssh",
          host: "192.168.1.100",
          port: 22
        },
        {
          name: "http-honeypot-01",
          type: "http",
          host: "192.168.1.101",
          port: 80
        }
      ]
    }
  },
  detectors: {
    ruleBased: {
      enabled: true
    },
    anomaly: {
      enabled: true
    },
    malware: {
      enabled: true
    },
    phishing: {
      enabled: true
    },
    ueba: {
      enabled: true
    }
  },
  ai: {
    commandParser: {
      enabled: true
    },
    incidentSummarizer: {
      enabled: true
    },
    playbookGenerator: {
      enabled: true
    },
    reportGenerator: {
      enabled: true
    }
  },
  responders: {
    playbookRunner: {
      enabled: true
    },
    firewall: {
      enabled: true,
      apiUrl: ''
    },
    userActions: {
      enabled: true,
      apiUrl: ''
    },
    notifier: {
      enabled: true,
      slack: {
        enabled: false,
        webhookUrl: ''
      },
      discord: {
        enabled: false,
        webhookUrl: ''
      },
      email: {
        enabled: false,
        smtpServer: ''
      },
      sms: {
        enabled: false,
        apiKey: ''
      }
    },
    ticketManager: {
      enabled: true,
      apiUrl: '',
      defaultAssignee: 'security-team'
    }
  },
  dashboard: {
    enabled: true,
    port: 3001,
    host: 'localhost'
  },
  logging: {
    level: 'info',
    file: './logs/soar.log'
  },
  scheduling: {
    logCollection: '*/5 * * * *', // Every 5 minutes
    threatFeedUpdate: '0 */1 * * *', // Every hour
    reportGeneration: '0 9 * * 1', // Every Monday at 9 AM
    darkWebMonitoring: '0 */6 * * *' // Every 6 hours
  }
};

/**
 * Load configuration from file
 * @param {string} configPath - Path to configuration file
 * @returns {Promise<Object>} - Configuration object
 */
async function loadConfig(configPath = './config/soar-config.json') {
  try {
    logEvent('INFO', `Loading configuration from: ${configPath}`);
    
    // Check if config file exists
    try {
      await fs.access(configPath);
    } catch (error) {
      // Config file doesn't exist, create it with defaults
      logEvent('INFO', 'Config file not found, creating with defaults');
      await saveConfig(DEFAULT_CONFIG, configPath);
      return DEFAULT_CONFIG;
    }
    
    // Read config file
    const configFile = await fs.readFile(configPath, 'utf8');
    const config = JSON.parse(configFile);
    
    // Merge with default config to ensure all keys exist
    const mergedConfig = mergeConfigs(DEFAULT_CONFIG, config);
    
    logEvent('INFO', 'Configuration loaded successfully');
    return mergedConfig;
  } catch (error) {
    logEvent('ERROR', `Failed to load configuration: ${error.message}`);
    return DEFAULT_CONFIG;
  }
}

/**
 * Save configuration to file
 * @param {Object} config - Configuration object
 * @param {string} configPath - Path to configuration file
 * @returns {Promise<void>}
 */
async function saveConfig(config, configPath = './config/soar-config.json') {
  try {
    logEvent('INFO', `Saving configuration to: ${configPath}`);
    
    // Ensure config directory exists
    const configDir = path.dirname(configPath);
    try {
      await fs.access(configDir);
    } catch (error) {
      await fs.mkdir(configDir, { recursive: true });
    }
    
    // Write config file
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
    
    logEvent('INFO', 'Configuration saved successfully');
  } catch (error) {
    logEvent('ERROR', `Failed to save configuration: ${error.message}`);
    throw error;
  }
}

/**
 * Merge two configuration objects
 * @param {Object} defaultConfig - Default configuration
 * @param {Object} userConfig - User configuration
 * @returns {Object} - Merged configuration
 */
function mergeConfigs(defaultConfig, userConfig) {
  const merged = { ...defaultConfig };
  
  for (const key in userConfig) {
    if (typeof userConfig[key] === 'object' && userConfig[key] !== null && !Array.isArray(userConfig[key])) {
      merged[key] = mergeConfigs(merged[key] || {}, userConfig[key]);
    } else {
      merged[key] = userConfig[key];
    }
  }
  
  return merged;
}

/**
 * Get a value from configuration using dot notation
 * @param {Object} config - Configuration object
 * @param {string} path - Dot notation path (e.g., 'collectors.log.enabled')
 * @returns {any} - Configuration value
 */
function getConfigValue(config, path) {
  return path.split('.').reduce((obj, key) => obj && obj[key], config);
}

/**
 * Set a value in configuration using dot notation
 * @param {Object} config - Configuration object
 * @param {string} path - Dot notation path (e.g., 'collectors.log.enabled')
 * @param {any} value - Value to set
 * @returns {Object} - Updated configuration
 */
function setConfigValue(config, path, value) {
  const keys = path.split('.');
  const lastKey = keys.pop();
  
  let current = config;
  for (const key of keys) {
    if (!current[key]) current[key] = {};
    current = current[key];
  }
  
  current[lastKey] = value;
  return config;
}

/**
 * Validate configuration
 * @param {Object} config - Configuration to validate
 * @returns {Object} - Validation results
 */
function validateConfig(config) {
  const errors = [];
  
  // Check required sections
  if (!config.collectors) {
    errors.push('Missing collectors section');
  }
  
  if (!config.detectors) {
    errors.push('Missing detectors section');
  }
  
  if (!config.responders) {
    errors.push('Missing responders section');
  }
  
  // Check critical configuration values
  if (config.responders.notifier.slack.enabled && !config.responders.notifier.slack.webhookUrl) {
    errors.push('Slack webhook URL required when Slack notifications are enabled');
  }
  
  if (config.responders.notifier.discord.enabled && !config.responders.notifier.discord.webhookUrl) {
    errors.push('Discord webhook URL required when Discord notifications are enabled');
  }
  
  return {
    valid: errors.length === 0,
    errors: errors
  };
}

module.exports = {
  DEFAULT_CONFIG,
  loadConfig,
  saveConfig,
  mergeConfigs,
  getConfigValue,
  setConfigValue,
  validateConfig
};