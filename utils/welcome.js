const { EmbedBuilder } = require('discord.js');
const { get, set } = require('./database');

/**
 * Send welcome message to a user
 * @param {GuildMember} member - The member who joined
 * @param {Client} client - The Discord client
 */
async function sendWelcomeMessage(member, client) {
  // Check if welcome system is enabled
  if (!client.config.welcome.enabled) return;
  
  // Get welcome settings from database
  const welcomeEnabled = await get(`guilds.${member.guild.id}.welcome.enabled`) || false;
  if (!welcomeEnabled) return;
  
  const channelId = await get(`guilds.${member.guild.id}.welcome.channel`);
  if (!channelId) return;
  
  const channel = client.channels.cache.get(channelId);
  if (!channel) return;
  
  // Get welcome message template
  const messageTemplate = await get(`guilds.${member.guild.id}.welcome.message`) || 
    client.config.welcome.defaultMessage || 
    'Welcome {user} to {server.name}! You are member #{member.count}.';
  
  // Replace variables in the message
  const welcomeMessage = messageTemplate
    .replace(/{user}/g, member.toString())
    .replace(/{server.name}/g, member.guild.name)
    .replace(/{member.count}/g, member.guild.memberCount);
  
  try {
    await channel.send(welcomeMessage);
  } catch (error) {
    console.error('Failed to send welcome message:', error);
  }
}

/**
 * Send goodbye message when a user leaves
 * @param {GuildMember} member - The member who left
 * @param {Client} client - The Discord client
 */
async function sendGoodbyeMessage(member, client) {
  // Check if goodbye system is enabled
  if (!client.config.goodbye.enabled) return;
  
  // Get goodbye settings from database
  const goodbyeEnabled = await get(`guilds.${member.guild.id}.goodbye.enabled`) || false;
  if (!goodbyeEnabled) return;
  
  const channelId = await get(`guilds.${member.guild.id}.goodbye.channel`);
  if (!channelId) return;
  
  const channel = client.channels.cache.get(channelId);
  if (!channel) return;
  
  // Get goodbye message template
  const messageTemplate = await get(`guilds.${member.guild.id}.goodbye.message`) || 
    client.config.goodbye.defaultMessage || 
    'Goodbye {user}! Thanks for being a part of {server.name}.';
  
  // Replace variables in the message
  const goodbyeMessage = messageTemplate
    .replace(/{user}/g, member.user.tag)
    .replace(/{server.name}/g, member.guild.name);
  
  try {
    await channel.send(goodbyeMessage);
  } catch (error) {
    console.error('Failed to send goodbye message:', error);
  }
}

/**
 * Set welcome settings for a guild
 * @param {string} guildId - The guild ID
 * @param {Object} settings - The welcome settings
 */
async function setWelcomeSettings(guildId, settings) {
  await set(`guilds.${guildId}.welcome`, settings);
}

/**
 * Set goodbye settings for a guild
 * @param {string} guildId - The guild ID
 * @param {Object} settings - The goodbye settings
 */
async function setGoodbyeSettings(guildId, settings) {
  await set(`guilds.${guildId}.goodbye`, settings);
}

module.exports = {
  sendWelcomeMessage,
  sendGoodbyeMessage,
  setWelcomeSettings,
  setGoodbyeSettings
};