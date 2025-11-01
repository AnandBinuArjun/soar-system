const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { get, push } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mute a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to mute')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('duration')
        .setDescription('The duration of the mute (e.g., 10m, 1h, 1d)')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for the mute')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const duration = interaction.options.getString('duration') || '10m';
    const reason = interaction.options.getString('reason') || 'No reason provided';
    
    // Check if user is in the guild
    const member = interaction.guild.members.cache.get(user.id);
    if (!member) {
      return await interaction.reply({ content: 'User not found in this server!', ephemeral: true });
    }
    
    // Parse duration
    let muteDuration = 10 * 60 * 1000; // Default 10 minutes
    const durationValue = parseInt(duration);
    
    if (duration.includes('m')) {
      muteDuration = durationValue * 60 * 1000;
    } else if (duration.includes('h')) {
      muteDuration = durationValue * 60 * 60 * 1000;
    } else if (duration.includes('d')) {
      muteDuration = durationValue * 24 * 60 * 60 * 1000;
    }
    
    // Apply timeout
    try {
      await member.timeout(muteDuration, reason);
    } catch (error) {
      return await interaction.reply({ 
        content: `❌ Failed to mute ${user.tag}: ${error.message}`, 
        ephemeral: true 
      });
    }
    
    // Get user's moderation history
    const modHistoryKey = `guilds.${interaction.guild.id}.users.${user.id}.moderation`;
    let modHistory = await get(modHistoryKey) || [];
    
    // Add new mute action
    const action = {
      type: 'mute',
      moderator: interaction.user.tag,
      reason: reason,
      duration: duration,
      timestamp: new Date().toISOString()
    };
    
    modHistory.push(action);
    await push(modHistoryKey, action);
    
    // Send DM to user
    try {
      await user.send(`You have been muted in ${interaction.guild.name} for ${duration} for: ${reason}`);
    } catch (error) {
      console.error('Failed to send mute DM:', error);
    }
    
    // Reply to moderator
    await interaction.reply({ 
      content: `✅ Muted ${user.tag} for ${duration} for: ${reason}`, 
      ephemeral: true 
    });
    
    // Log the action
    const { logModerationAction } = require('../utils/moderation');
    await logModerationAction({ 
      author: user, 
      guild: interaction.guild, 
      channel: interaction.channel 
    }, `Mute (${duration}): ${reason}`, client);
  },
};