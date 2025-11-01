const { Events } = require('discord.js');
const { get } = require('../utils/database');
const { sendWelcomeMessage } = require('../utils/welcome');
const { handleMemberJoin } = require('../utils/antiRaid');
const { sendVerification } = require('../utils/verification');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member, client) {
    // Handle anti-raid system
    await handleMemberJoin(member, client);
    
    // Send welcome message
    await sendWelcomeMessage(member, client);
    
    // Send verification if enabled
    await sendVerification(member, client);
    
    // Check if auto-DM is enabled in database settings
    const autoDMEnabled = client.database ? 
      await get('settings.autoDMNewMembers') : 
      true; // Default to true if database not available
    
    if (autoDMEnabled) {
      // Get welcome message from database or use default
      const welcomeMessage = client.database ?
        await get('settings.welcomeMessage') ||
        `Welcome to ${member.guild.name}! Enjoy your stay!` :
        `Welcome to ${member.guild.name}! Enjoy your stay!`;
      
      // Send welcome DM
      try {
        await member.user.send(welcomeMessage);
      } catch (error) {
        console.error(`Could not send welcome DM to ${member.user.tag}:`, error);
      }
    }
  },
};