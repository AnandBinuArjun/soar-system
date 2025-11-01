/**
 * Global ban system utilities
 */

const { EmbedBuilder } = require('discord.js');
const { getSetting, setSetting } = require('./database');

/**
 * Check if a user is globally banned when they join a server
 * @param {GuildMember} member - The member who joined
 * @param {Client} client - The Discord client
 */
async function checkGlobalBanOnJoin(member, client) {
  // Get global ban list
  const globalBans = await getSetting('globalBans', []);
  
  // Check if user is globally banned
  const isBanned = globalBans.some(ban => ban.userId === member.id);
  
  if (isBanned) {
    // Get ban details
    const banDetails = globalBans.find(ban => ban.userId === member.id);
    
    try {
      // Ban the user from the server
      await member.guild.bans.create(member.id, {
        reason: `Globally banned: ${banDetails.reason}`
      });
      
      // Log the automatic ban
      console.log(`Automatically banned ${member.user.tag} (${member.id}) from ${member.guild.name} due to global ban`);
    } catch (error) {
      console.error(`Failed to automatically ban ${member.user.tag} (${member.id}) from ${member.guild.name}:`, error);
    }
  }
}

/**
 * Add a user to the global ban list
 * @param {string} userId - The ID of the user to ban
 * @param {string} reason - The reason for the ban
 * @param {string} proof - Evidence for the ban
 * @param {User} moderator - The moderator who issued the ban
 * @returns {Promise<boolean>} - Whether the ban was successful
 */
async function addGlobalBan(userId, reason, proof, moderator) {
  try {
    // Get current global bans
    const globalBans = await getSetting('globalBans', []);
    
    // Check if user is already banned
    const existingBan = globalBans.find(ban => ban.userId === userId);
    if (existingBan) {
      return false; // User already banned
    }
    
    // Add new ban
    globalBans.push({
      userId,
      reason,
      proof,
      moderatorId: moderator.id,
      timestamp: new Date().toISOString()
    });
    
    // Save updated ban list
    await setSetting('globalBans', globalBans);
    
    return true;
  } catch (error) {
    console.error('Failed to add global ban:', error);
    return false;
  }
}

/**
 * Remove a user from the global ban list
 * @param {string} userId - The ID of the user to unban
 * @param {string} reason - The reason for the unban
 * @param {User} moderator - The moderator who issued the unban
 * @returns {Promise<boolean>} - Whether the unban was successful
 */
async function removeGlobalBan(userId, reason, moderator) {
  try {
    // Get current global bans
    const globalBans = await getSetting('globalBans', []);
    
    // Check if user is banned
    const banIndex = globalBans.findIndex(ban => ban.userId === userId);
    if (banIndex === -1) {
      return false; // User not banned
    }
    
    // Remove ban
    globalBans.splice(banIndex, 1);
    
    // Save updated ban list
    await setSetting('globalBans', globalBans);
    
    return true;
  } catch (error) {
    console.error('Failed to remove global ban:', error);
    return false;
  }
}

/**
 * Check if a user is globally banned
 * @param {string} userId - The ID of the user to check
 * @returns {Promise<Object|null>} - Ban details if banned, null if not
 */
async function isGloballyBanned(userId) {
  try {
    // Get global ban list
    const globalBans = await getSetting('globalBans', []);
    
    // Check if user is banned
    const banDetails = globalBans.find(ban => ban.userId === userId);
    
    return banDetails || null;
  } catch (error) {
    console.error('Failed to check global ban status:', error);
    return null;
  }
}

module.exports = {
  checkGlobalBanOnJoin,
  addGlobalBan,
  removeGlobalBan,
  isGloballyBanned
};