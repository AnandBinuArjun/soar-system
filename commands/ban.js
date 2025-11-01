const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { get, push } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to ban')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('duration')
        .setDescription('The duration of the ban (e.g., 1d, 7d, 30d) - leave empty for permanent')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for the ban')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const duration = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    
    // Check if user is in the guild
    const member = interaction.guild.members.cache.get(user.id);
    
    // Check if user can be banned
    if (member && !member.bannable) {
      return await interaction.reply({ 
        content: `❌ I cannot ban ${user.tag}. They may have a higher role than me or I lack permissions.`, 
        ephemeral: true 
      });
    }
    
    // Parse duration for temporary ban
    let deleteDays = 0;
    if (duration) {
      const durationValue = parseInt(duration);
      if (duration.includes('d')) {
        deleteDays = Math.min(durationValue, 7); // Max 7 days of message deletion
      }
    }
    
    // Ban the user
    try {
      await interaction.guild.bans.create(user.id, { 
        reason: reason,
        deleteMessageDays: deleteDays
      });
    } catch (error) {
      return await interaction.reply({ 
        content: `❌ Failed to ban ${user.tag}: ${error.message}`, 
        ephemeral: true 
      });
    }
    
    // Get user's moderation history
    const modHistoryKey = `guilds.${interaction.guild.id}.users.${user.id}.moderation`;
    let modHistory = await get(modHistoryKey) || [];
    
    // Add new ban action
    const action = {
      type: 'ban',
      moderator: interaction.user.tag,
      reason: reason,
      duration: duration || 'permanent',
      timestamp: new Date().toISOString()
    };
    
    modHistory.push(action);
    await push(modHistoryKey, action);
    
    // Send DM to user (if they're in the server)
    if (member) {
      try {
        await user.send(`You have been banned from ${interaction.guild.name} ${duration ? `for ${duration} ` : ''}for: ${reason}`);
      } catch (error) {
        console.error('Failed to send ban DM:', error);
      }
    }
    
    // Reply to moderator
    await interaction.reply({ 
      content: `✅ Banned ${user.tag} ${duration ? `for ${duration} ` : ''}for: ${reason}`, 
      ephemeral: true 
    });
    
    // Log the action
    const { logModerationAction } = require('../utils/moderation');
    await logModerationAction({ 
      author: user, 
      guild: interaction.guild, 
      channel: interaction.channel 
    }, `Ban${duration ? ` (${duration})` : ''}: ${reason}`, client);
  },
};