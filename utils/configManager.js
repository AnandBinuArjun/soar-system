const fs = require('fs').promises;
const path = require('path');

// Default configuration
const DEFAULT_CONFIG = {
  // Bot settings
  bot: {
    prefix: '!',
    status: {
      enabled: true,
      interval: 10000 // 10 seconds
    }
  },
  
  // Database settings
  database: {
    path: './database.json',
    backup: {
      enabled: true,
      interval: 3600000 // 1 hour
    }
  },
  
  // Moderation settings
  moderation: {
    spam: {
      enabled: true,
      messageThreshold: 5,
      timeWindow: 5000,
      muteDuration: 600000
    },
    badWords: {
      enabled: true,
      list: []
    },
    links: {
      enabled: false,
      whitelist: []
    },
    invites: {
      enabled: false
    },
    emojis: {
      enabled: false,
      maxCount: 10
    },
    autoWarn: {
      enabled: true,
      thresholds: {
        warn: 3,
        mute: 5,
        kick: 7,
        ban: 10
      }
    }
  },
  
  // Leveling system
  leveling: {
    enabled: true,
    xp: {
      perMessage: 1,
      perAttachment: 2,
      perReaction: 1
    },
    cooldown: 60000, // 1 minute
    multiplier: 1.5
  },
  
  // Welcome system
  welcome: {
    enabled: true,
    defaultMessage: 'Welcome {user} to {server.name}! You are member #{member.count}.'
  },
  
  // Goodbye system
  goodbye: {
    enabled: true,
    defaultMessage: 'Goodbye {user}! Thanks for being a part of {server.name}.'
  },
  
  // CFX Monitoring
  cfx: {
    enabled: false,
    checkInterval: 300000, // 5 minutes
    channelId: null
  },
  
  // Logging
  logging: {
    enabled: true,
    channelId: null,
    events: {
      messageEdit: true,
      messageDelete: true,
      memberJoin: true,
      memberLeave: true
    }
  }
};

/**
 * Load configuration from file
 * @returns {Promise<Object>} Configuration object
 */
async function loadConfig() {
  try {
    const configPath = path.join(__dirname, '..', 'config.json');
    const data = await fs.readFile(configPath, 'utf8');
    const configFile = JSON.parse(data);
    
    // Merge with default config to ensure all keys exist
    return mergeConfig(DEFAULT_CONFIG, configFile);
  } catch (error) {
    console.log('Config file not found or invalid, creating default config...');
    await saveConfig(DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
  }
}

/**
 * Save configuration to file
 * @param {Object} config - Configuration object to save
 * @returns {Promise<void>}
 */
async function saveConfig(config) {
  try {
    const configPath = path.join(__dirname, '..', 'config.json');
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
  } catch (error) {
    console.error('Error saving config:', error);
  }
}

/**
 * Get a value from the configuration using a key path
 * @param {Object} config - Configuration object
 * @param {string} keyPath - Dot notation path to the value (e.g., 'moderation.spam.enabled')
 * @returns {any} Value at the key path or undefined
 */
function get(config, keyPath) {
  return keyPath.split('.').reduce((obj, key) => obj && obj[key], config);
}

/**
 * Set a value in the configuration using a key path
 * @param {Object} config - Configuration object
 * @param {string} keyPath - Dot notation path to the value (e.g., 'moderation.spam.enabled')
 * @param {any} value - Value to set
 * @returns {Object} Updated configuration object
 */
function set(config, keyPath, value) {
  const keys = keyPath.split('.');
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
 * Merge two configuration objects
 * @param {Object} defaultConfig - Default configuration
 * @param {Object} userConfig - User configuration
 * @returns {Object} Merged configuration
 */
function mergeConfig(defaultConfig, userConfig) {
  const merged = { ...defaultConfig };
  
  for (const key in userConfig) {
    if (typeof userConfig[key] === 'object' && userConfig[key] !== null && !Array.isArray(userConfig[key])) {
      merged[key] = mergeConfig(merged[key] || {}, userConfig[key]);
    } else {
      merged[key] = userConfig[key];
    }
  }
  
  return merged;
}

module.exports = {
  DEFAULT_CONFIG,
  loadConfig,
  saveConfig,
  get,
  set
};