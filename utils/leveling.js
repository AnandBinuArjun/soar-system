const { get, set, increment } = require('./database');

/**
 * Calculate XP needed for a level
 * @param {number} level - The level to calculate XP for
 * @param {Client} client - The Discord client
 * @returns {number} - XP needed to reach that level
 */
function calculateXPForLevel(level, client) {
  const multiplier = client.config.leveling.multiplier || 1.5;
  return Math.floor(100 * Math.pow(multiplier, level - 1));
}

/**
 * Get a user's current level and XP
 * @param {string} guildId - The guild ID
 * @param {string} userId - The user ID
 * @returns {Promise<Object>} - User's level and XP
 */
async function getUserLevel(guildId, userId) {
  const levelKey = `guilds.${guildId}.users.${userId}.level`;
  const xpKey = `guilds.${guildId}.users.${userId}.xp`;
  
  const level = await get(levelKey) || 1;
  const xp = await get(xpKey) || 0;
  
  return { level, xp };
}

/**
 * Award XP to a user
 * @param {string} guildId - The guild ID
 * @param {string} userId - The user ID
 * @param {number} xp - Amount of XP to award
 * @param {Client} client - The Discord client
 * @returns {Promise<Object>} - Updated level and XP, and whether user leveled up
 */
async function awardXP(guildId, userId, xp, client) {
  // Check if leveling is enabled
  if (!client.config.leveling.enabled) {
    return { leveledUp: false };
  }
  
  // Get XP settings from config
  const xpSettings = client.config.leveling;
  
  // Check cooldown
  const lastXpKey = `guilds.${guildId}.users.${userId}.lastXp`;
  const lastXp = await get(lastXpKey) || 0;
  const now = Date.now();
  const cooldown = xpSettings.cooldown || 60000;
  
  if (now - lastXp < cooldown) {
    return { leveledUp: false };
  }
  
  // Update last XP time
  await set(lastXpKey, now);
  
  // Get current level and XP
  const { level, xp: currentXp } = await getUserLevel(guildId, userId);
  
  // Calculate new XP
  const xpAward = xp || xpSettings.xp.perMessage || 1;
  const newXP = currentXp + xpAward;
  
  // Check if user leveled up
  const xpNeeded = calculateXPForLevel(level, client);
  let newLevel = level;
  let leveledUp = false;
  
  if (newXP >= xpNeeded) {
    newLevel = level + 1;
    leveledUp = true;
  }
  
  // Save new values
  await set(`guilds.${guildId}.users.${userId}.level`, newLevel);
  await set(`guilds.${guildId}.users.${userId}.xp`, newXP);
  
  return { level: newLevel, xp: newXP, leveledUp };
}

/**
 * Get the leaderboard for a guild
 * @param {string} guildId - The guild ID
 * @param {number} limit - Number of users to return (default: 10)
 * @returns {Promise<Array>} - Array of users sorted by XP
 */
async function getLeaderboard(guildId, limit = 10) {
  // In a real implementation, this would query the database for all users
  // For now, we'll return a placeholder
  return [];
}

module.exports = {
  calculateXPForLevel,
  getUserLevel,
  awardXP,
  getLeaderboard
};