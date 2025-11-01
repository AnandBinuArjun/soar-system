/**
 * Audit log monitoring utilities
 */

const { EmbedBuilder } = require('discord.js');
const { logActivity } = require('./database');

/**
 * Log role changes to the audit log channel
 * @param {GuildAuditLogsEntry} auditLogEntry - The audit log entry
 * @param {Guild} guild - The guild where the change occurred
 * @param {Client} client - The Discord client
 */
async function logRoleChange(auditLogEntry, guild, client) {
  // Check if logging is enabled
  if (!client.config.logging.enabled) return;
  
  // Get log channel
  const logChannelId = client.config.logging.channel;
  if (!logChannelId) return;
  
  const logChannel = guild.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  // Create embed
  const embed = new EmbedBuilder()
    .setTitle('Role Updated')
    .setColor(0x0099FF)
    .addFields(
      { name: 'Role', value: auditLogEntry.target.name, inline: true },
      { name: 'Action', value: auditLogEntry.actionType, inline: true },
      { name: 'Responsible Moderator', value: auditLogEntry.executor.tag, inline: true }
    )
    .setTimestamp();
  
  // Send log
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send role change log:', error);
  }
  
  // Log activity
  await logActivity('auditLogs', {
    action: 'role_change',
    roleId: auditLogEntry.target.id,
    roleName: auditLogEntry.target.name,
    actionType: auditLogEntry.actionType,
    executorId: auditLogEntry.executor.id,
    guildId: guild.id,
    timestamp: new Date().toISOString()
  });
}

/**
 * Log channel changes to the audit log channel
 * @param {GuildAuditLogsEntry} auditLogEntry - The audit log entry
 * @param {Guild} guild - The guild where the change occurred
 * @param {Client} client - The Discord client
 */
async function logChannelChange(auditLogEntry, guild, client) {
  // Check if logging is enabled
  if (!client.config.logging.enabled) return;
  
  // Get log channel
  const logChannelId = client.config.logging.channel;
  if (!logChannelId) return;
  
  const logChannel = guild.channels.cache.get(logChannelId);
  if (!logChannel) return;
  
  // Create embed
  const embed = new EmbedBuilder()
    .setTitle('Channel Updated')
    .setColor(0x0099FF)
    .addFields(
      { name: 'Channel', value: auditLogEntry.target.name, inline: true },
      { name: 'Action', value: auditLogEntry.actionType, inline: true },
      { name: 'Responsible Moderator', value: auditLogEntry.executor.tag, inline: true }
    )
    .setTimestamp();
  
  // Send log
  try {
    await logChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send channel change log:', error);
  }
  
  // Log activity
  await logActivity('auditLogs', {
    action: 'channel_change',
    channelId: auditLogEntry.target.id,
    channelName: auditLogEntry.target.name,
    actionType: auditLogEntry.actionType,
    executorId: auditLogEntry.executor.id,
    guildId: guild.id,
    timestamp: new Date().toISOString()
  });
}

/**
 * Monitor webhook changes
 * @param {GuildAuditLogsEntry} auditLogEntry - The audit log entry
 * @param {Guild} guild - The guild where the change occurred
 * @param {Client} client - The Discord client
 */
async function monitorWebhooks(auditLogEntry, guild, client) {
  // Log activity
  await logActivity('auditLogs', {
    action: 'webhook_change',
    webhookId: auditLogEntry.target.id,
    actionType: auditLogEntry.actionType,
    executorId: auditLogEntry.executor.id,
    guildId: guild.id,
    timestamp: new Date().toISOString()
  });
}

/**
 * Monitor integration changes
 * @param {GuildAuditLogsEntry} auditLogEntry - The audit log entry
 * @param {Guild} guild - The guild where the change occurred
 * @param {Client} client - The Discord client
 */
async function monitorIntegrations(auditLogEntry, guild, client) {
  // Log activity
  await logActivity('auditLogs', {
    action: 'integration_change',
    integrationId: auditLogEntry.target.id,
    actionType: auditLogEntry.actionType,
    executorId: auditLogEntry.executor.id,
    guildId: guild.id,
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  logRoleChange,
  logChannelChange,
  monitorWebhooks,
  monitorIntegrations
};