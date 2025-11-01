const { EmbedBuilder } = require('discord.js');
const { get, set } = require('./database');

/**
 * Log message edits
 * @param {Message} oldMessage - The old message
 * @param {Message} newMessage - The new message
 * @param {Client} client - The Discord client
 */
async function logMessageEdit(oldMessage, newMessage, client) {
  // Skip bot messages and DMs
  if (newMessage.author.bot || !newMessage.guild) return;
  
  // Skip if content is the same
  if (oldMessage.content === newMessage.content) return;
  
  // Get log channel from database
  const logChannelId = await get(`guilds.${newMessage.guild.id}.logChannel`);
  if (!logChannelId) return;
  
  const logChannel = client.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  const embed = new EmbedBuilder()
    .setTitle('Message Edited')
    .setColor(0xff9900)
    .addFields(
      { name: 'User', value: `${newMessage.author.tag} (${newMessage.author.id})`, inline: true },
      { name: 'Channel', value: newMessage.channel.toString(), inline: true },
      { name: 'Before', value: oldMessage.content.substring(0, 1024) || '*Empty*', inline: false },
      { name: 'After', value: newMessage.content.substring(0, 1024) || '*Empty*', inline: false }
    )
    .setTimestamp();
  
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send log message:', error);
  }
}

/**
 * Log message deletes
 * @param {Message} message - The deleted message
 * @param {Client} client - The Discord client
 */
async function logMessageDelete(message, client) {
  // Skip bot messages and DMs
  if (message.author.bot || !message.guild) return;
  
  // Get log channel from database
  const logChannelId = await get(`guilds.${message.guild.id}.logChannel`);
  if (!logChannelId) return;
  
  const logChannel = client.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  const embed = new EmbedBuilder()
    .setTitle('Message Deleted')
    .setColor(0xff0000)
    .addFields(
      { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
      { name: 'Channel', value: message.channel.toString(), inline: true },
      { name: 'Content', value: message.content.substring(0, 1024) || '*Empty*', inline: false }
    )
    .setTimestamp();
  
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send log message:', error);
  }
}

/**
 * Log member joins
 * @param {GuildMember} member - The member who joined
 * @param {Client} client - The Discord client
 */
async function logMemberJoin(member, client) {
  // Get log channel from database
  const logChannelId = await get(`guilds.${member.guild.id}.logChannel`);
  if (!logChannelId) return;
  
  const logChannel = client.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  const embed = new EmbedBuilder()
    .setTitle('Member Joined')
    .setColor(0x00ff00)
    .setThumbnail(member.user.displayAvatarURL())
    .addFields(
      { name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
      { name: 'Account Created', value: member.user.createdAt.toDateString(), inline: true }
    )
    .setTimestamp();
  
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send log message:', error);
  }
}

/**
 * Log member leaves
 * @param {GuildMember} member - The member who left
 * @param {Client} client - The Discord client
 */
async function logMemberLeave(member, client) {
  // Get log channel from database
  const logChannelId = await get(`guilds.${member.guild.id}.logChannel`);
  if (!logChannelId) return;
  
  const logChannel = client.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  const embed = new EmbedBuilder()
    .setTitle('Member Left')
    .setColor(0xff0000)
    .setThumbnail(member.user.displayAvatarURL())
    .addFields(
      { name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
      { name: 'Joined Server', value: member.joinedAt ? member.joinedAt.toDateString() : 'Unknown', inline: true }
    )
    .setTimestamp();
  
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send log message:', error);
  }
}

/**
 * Set log channel for a guild
 * @param {string} guildId - The guild ID
 * @param {string} channelId - The channel ID to log to
 */
async function setLogChannel(guildId, channelId) {
  await set(`guilds.${guildId}.logChannel`, channelId);
}

module.exports = {
  logMessageEdit,
  logMessageDelete,
  logMemberJoin,
  logMemberLeave,
  setLogChannel
};