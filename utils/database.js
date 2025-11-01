const fs = require('fs').promises;
const path = require('path');

const DATABASE_FILE = path.join(__dirname, '..', 'database.json');

/**
 * Load database from JSON file
 * @returns {Promise<Object>} Database object
 */
async function loadDatabase() {
  try {
    const data = await fs.readFile(DATABASE_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist or is invalid, return default structure
    console.log('Database file not found or invalid, creating new one...');
    const defaultDb = {
      "users": {},
      "guilds": {},
      "statistics": {
        "totalDMsSent": 0,
        "totalCommandsExecuted": 0,
        "uptimeHistory": [],
        "moderationActions": [],
        "userActivities": []
      },
      "settings": {
        "autoDMNewMembers": true,
        "forwardDMsToOwner": false,
        "welcomeMessage": "Welcome to the server! Enjoy your stay!",
        "leaveMessage": "Goodbye! We'll miss you!"
      },
      "activities": {
        "moderation": [],
        "verification": [],
        "cfxMonitoring": [],
        "userJoins": [],
        "userLeaves": [],
        "commands": [],
        "buttonInteractions": []
      }
    };
    await saveDatabase(defaultDb);
    return defaultDb;
  }
}

/**
 * Save database to JSON file
 * @param {Object} db - Database object to save
 * @returns {Promise<void>}
 */
async function saveDatabase(db) {
  try {
    await fs.writeFile(DATABASE_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

/**
 * Get a value from the database using a key path
 * @param {string} keyPath - Dot notation path to the value (e.g., 'users.123456789.settings')
 * @returns {Promise<any>} Value at the key path or undefined
 */
async function get(keyPath) {
  const db = await loadDatabase();
  return keyPath.split('.').reduce((obj, key) => obj && obj[key], db);
}

/**
 * Set a value in the database using a key path
 * @param {string} keyPath - Dot notation path to the value (e.g., 'users.123456789.settings')
 * @param {any} value - Value to set
 * @returns {Promise<void>}
 */
async function set(keyPath, value) {
  const db = await loadDatabase();
  const keys = keyPath.split('.');
  const lastKey = keys.pop();
  
  let current = db;
  for (const key of keys) {
    if (!current[key]) current[key] = {};
    current = current[key];
  }
  
  current[lastKey] = value;
  await saveDatabase(db);
}

/**
 * Increment a numeric value in the database
 * @param {string} keyPath - Dot notation path to the numeric value
 * @param {number} amount - Amount to increment by (default: 1)
 * @returns {Promise<number>} New value
 */
async function increment(keyPath, amount = 1) {
  const currentValue = await get(keyPath) || 0;
  const newValue = currentValue + amount;
  await set(keyPath, newValue);
  return newValue;
}

/**
 * Push an item to an array in the database
 * @param {string} keyPath - Dot notation path to the array
 * @param {any} item - Item to push to the array
 * @returns {Promise<number>} New length of the array
 */
async function push(keyPath, item) {
  const currentArray = await get(keyPath) || [];
  currentArray.push(item);
  await set(keyPath, currentArray);
  return currentArray.length;
}

/**
 * Log an activity to the database
 * @param {string} type - Type of activity
 * @param {Object} data - Activity data
 * @returns {Promise<void>}
 */
async function logActivity(type, data) {
  const activity = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    type,
    timestamp: new Date().toISOString(),
    data
  };
  
  await push(`activities.${type}`, activity);
}

/**
 * Get recent activities from the database
 * @param {string} type - Type of activity (optional)
 * @param {number} limit - Number of activities to return (default: 100)
 * @returns {Promise<Array>} Array of activities
 */
async function getActivities(type, limit = 100) {
  if (type) {
    const activities = await get(`activities.${type}`) || [];
    return activities.slice(-limit);
  } else {
    // Get all activities
    const db = await loadDatabase();
    return db.activities || {};
  }
}

module.exports = {
  loadDatabase,
  saveDatabase,
  get,
  set,
  increment,
  push,
  logActivity,
  getActivities
};