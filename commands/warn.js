const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { get, push } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to warn')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for the warning')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    
    // Check if user is in the guild
    const member = interaction.guild.members.cache.get(user.id);
    if (!member) {
      return await interaction.reply({ content: 'User not found in this server!', ephemeral: true });
    }
    
    // Get user's moderation history
    const modHistoryKey = `guilds.${interaction.guild.id}.users.${user.id}.moderation`;
    let modHistory = await get(modHistoryKey) || [];
    
    // Add new warning
    const action = {
      type: 'warn',
      moderator: interaction.user.tag,
      reason: reason,
      timestamp: new Date().toISOString()
    };
    
    modHistory.push(action);
    await push(modHistoryKey, action);
    
    // Send DM to user
    try {
      await user.send(`You have been warned in ${interaction.guild.name} for: ${reason}`);
    } catch (error) {
      console.error('Failed to send warning DM:', error);
    }
    
    // Reply to moderator
    await interaction.reply({ 
      content: `✅ Warned ${user.tag} for: ${reason}`, 
      ephemeral: true 
    });
    
    // Log the action
    const { logModerationAction } = require('../utils/moderation');
    await logModerationAction({ 
      author: user, 
      guild: interaction.guild, 
      channel: interaction.channel 
    }, `Warn: ${reason}`, client);
  },
};