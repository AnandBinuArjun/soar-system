const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { get, push } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a user from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to kick')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for the kick')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    
    // Check if user is in the guild
    const member = interaction.guild.members.cache.get(user.id);
    if (!member) {
      return await interaction.reply({ content: 'User not found in this server!', ephemeral: true });
    }
    
    // Check if user can be kicked
    if (!member.kickable) {
      return await interaction.reply({ 
        content: `❌ I cannot kick ${user.tag}. They may have a higher role than me or I lack permissions.`, 
        ephemeral: true 
      });
    }
    
    // Kick the user
    try {
      await member.kick(reason);
    } catch (error) {
      return await interaction.reply({ 
        content: `❌ Failed to kick ${user.tag}: ${error.message}`, 
        ephemeral: true 
      });
    }
    
    // Get user's moderation history
    const modHistoryKey = `guilds.${interaction.guild.id}.users.${user.id}.moderation`;
    let modHistory = await get(modHistoryKey) || [];
    
    // Add new kick action
    const action = {
      type: 'kick',
      moderator: interaction.user.tag,
      reason: reason,
      timestamp: new Date().toISOString()
    };
    
    modHistory.push(action);
    await push(modHistoryKey, action);
    
    // Send DM to user
    try {
      await user.send(`You have been kicked from ${interaction.guild.name} for: ${reason}`);
    } catch (error) {
      console.error('Failed to send kick DM:', error);
    }
    
    // Reply to moderator
    await interaction.reply({ 
      content: `✅ Kicked ${user.tag} for: ${reason}`, 
      ephemeral: true 
    });
    
    // Log the action
    const { logModerationAction } = require('../utils/moderation');
    await logModerationAction({ 
      author: user, 
      guild: interaction.guild, 
      channel: interaction.channel 
    }, `Kick: ${reason}`, client);
  },
};