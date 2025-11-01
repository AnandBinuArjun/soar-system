const { EmbedBuilder } = require('discord.js');
const { get, set, push, logActivity } = require('./database');

/**
 * Check if a message contains spam
 * @param {Message} message - The message to check
 * @param {Client} client - The Discord client
 * @returns {boolean} - Whether the message is spam
 */
async function checkSpam(message, client) {
  if (!message.guild) return false;
  
  // Check if spam protection is enabled
  if (!client.config.moderation.spam.enabled) return false;
  
  // Get spam settings from config
  const spamSettings = client.config.moderation.spam;
  
  // Get user's recent messages
  const userId = message.author.id;
  const guildId = message.guild.id;
  
  // Initialize spam data if not exists
  if (!client.spamData) client.spamData = {};
  if (!client.spamData[guildId]) client.spamData[guildId] = {};
  if (!client.spamData[guildId][userId]) client.spamData[guildId][userId] = [];
  
  const now = Date.now();
  const userMessages = client.spamData[guildId][userId];
  
  // Add current message timestamp
  userMessages.push(now);
  
  // Remove messages older than time window
  const recentMessages = userMessages.filter(timestamp => now - timestamp < spamSettings.timeWindow);
  client.spamData[guildId][userId] = recentMessages;
  
  // Check if user has sent too many messages
  return recentMessages.length >= spamSettings.messageThreshold;
}

/**
 * Check if a message contains bad words
 * @param {string} content - The message content
 * @param {Client} client - The Discord client
 * @returns {boolean} - Whether the message contains bad words
 */
function checkBadWords(content, client) {
  // Check if bad words filter is enabled
  if (!client.config.moderation.badWords.enabled) return false;
  
  const badWords = client.config.moderation.badWords.list;
  if (!badWords || badWords.length === 0) return false;
  
  const lowerContent = content.toLowerCase();
  return badWords.some(word => lowerContent.includes(word.toLowerCase()));
}

/**
 * Check if a message contains links
 * @param {string} content - The message content
 * @param {Client} client - The Discord client
 * @returns {boolean} - Whether the message contains links
 */
function checkLinks(content, client) {
  // Check if link filter is enabled
  if (!client.config.moderation.links.enabled) return false;
  
  const LINK_REGEX = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA4-Z0-9()@:%_\+.~#?&//=]*)/gi;
  return LINK_REGEX.test(content);
}

/**
 * Check if a message contains Discord invites
 * @param {string} content - The message content
 * @param {Client} client - The Discord client
 * @returns {boolean} - Whether the message contains invites
 */
function checkInvites(content, client) {
  // Check if invite filter is enabled
  if (!client.config.moderation.invites.enabled) return false;
  
  const INVITE_REGEX = /(discord\.(gg|io|me|li)|discordapp\.com\/invite)\/.+[a-z]/gi;
  return INVITE_REGEX.test(content);
}

/**
 * Check if a message contains excessive emojis
 * @param {string} content - The message content
 * @param {Client} client - The Discord client
 * @returns {boolean} - Whether the message contains excessive emojis
 */
function checkEmojiSpam(content, client) {
  // Check if emoji filter is enabled
  if (!client.config.moderation.emojis.enabled) return false;
  
  const maxEmojis = client.config.moderation.emojis.maxCount || 10;
  
  const emojiRegex = /<a?:.+?:\d+>/g;
  const unicodeEmojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;
  
  const customEmojis = (content.match(emojiRegex) || []).length;
  const unicodeEmojis = (content.match(unicodeEmojiRegex) || []).length;
  
  return (customEmojis + unicodeEmojis) > maxEmojis;
}

/**
 * Handle moderation actions
 * @param {Message} message - The message that triggered moderation
 * @param {string} reason - The reason for moderation
 * @param {Client} client - The Discord client
 */
async function handleModeration(message, reason, client) {
  if (!message.guild) return;
  
  const userId = message.author.id;
  const guildId = message.guild.id;
  
  // Get user's moderation history
  const modHistoryKey = `guilds.${guildId}.users.${userId}.moderation`;
  let modHistory = await get(modHistoryKey) || [];
  
  // Add new moderation action
  const action = {
    type: reason,
    moderator: 'AutoMod',
    timestamp: new Date().toISOString(),
    messageId: message.id
  };
  
  modHistory.push(action);
  await set(modHistoryKey, modHistory);
  
  // Log activity
  await logActivity('moderation', {
    action: 'automod',
    userId,
    guildId,
    reason,
    messageId: message.id
  });
  
  // Log the moderation action
  await logModerationAction(message, reason, client);
  
  // Delete the message
  try {
    await message.delete();
  } catch (error) {
    console.error('Failed to delete message:', error);
  }
  
  // Send warning to user
  try {
    await message.author.send(`Your message in ${message.guild.name} was removed for: ${reason}`);
  } catch (error) {
    console.error('Failed to send warning DM:', error);
  }
}

/**
 * Log moderation actions
 * @param {Message} message - The message that triggered moderation
 * @param {string} reason - The reason for moderation
 * @param {Client} client - The Discord client
 */
async function logModerationAction(message, reason, client) {
  if (!message.guild) return;
  
  // Get log channel from database
  const logChannelId = await get(`guilds.${message.guild.id}.logChannel`);
  if (!logChannelId) return;
  
  const logChannel = client.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  const embed = new EmbedBuilder()
    .setTitle('Moderation Action')
    .setColor(0xff0000)
    .addFields(
      { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
      { name: 'Moderator', value: 'AutoMod', inline: true },
      { name: 'Reason', value: reason, inline: false },
      { name: 'Channel', value: message.channel.toString(), inline: true },
      { name: 'Message Content', value: message.content.substring(0, 1024), inline: false }
    )
    .setTimestamp();
  
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send log message:', error);
  }
}

/**
 * Check a message for violations
 * @param {Message} message - The message to check
 * @param {Client} client - The Discord client
 */
async function checkMessage(message, client) {
  // Skip bot messages and DMs
  if (message.author.bot || !message.guild) return;
  
  // Check for spam
  if (await checkSpam(message, client)) {
    await handleModeration(message, 'Spam detected', client);
    return;
  }
  
  // Check for bad words
  if (checkBadWords(message.content, client)) {
    await handleModeration(message, 'Bad word detected', client);
    return;
  }
  
  // Check for links (if enabled)
  if (checkLinks(message.content, client)) {
    await handleModeration(message, 'Link detected', client);
    return;
  }
  
  // Check for invites (if enabled)
  if (checkInvites(message.content, client)) {
    await handleModeration(message, 'Invite detected', client);
    return;
  }
  
  // Check for emoji spam (if enabled)
  if (checkEmojiSpam(message.content, client)) {
    await handleModeration(message, 'Emoji spam detected', client);
    return;
  }
}

module.exports = {
  checkMessage,
  logModerationAction,
  checkSpam,
  checkBadWords,
  checkLinks,
  checkInvites,
  checkEmojiSpam
};