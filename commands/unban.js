const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { get, push } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user from the server')
    .addStringOption(option =>
      option.setName('userid')
        .setDescription('The ID of the user to unban')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for the unban')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction, client) {
    const userId = interaction.options.getString('userid');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    
    // Check if user ID is valid
    if (!/^\d{17,19}$/.test(userId)) {
      return await interaction.reply({ 
        content: 'Invalid user ID. Please provide a valid Discord user ID.', 
        ephemeral: true 
      });
    }
    
    // Check if user is actually banned
    try {
      const ban = await interaction.guild.bans.fetch(userId);
      if (!ban) {
        return await interaction.reply({ 
          content: 'User is not banned from this server.', 
          ephemeral: true 
        });
      }
    } catch (error) {
      return await interaction.reply({ 
        content: 'User is not banned from this server.', 
        ephemeral: true 
      });
    }
    
    // Unban the user
    try {
      await interaction.guild.bans.remove(userId, reason);
    } catch (error) {
      return await interaction.reply({ 
        content: `❌ Failed to unban user: ${error.message}`, 
        ephemeral: true 
      });
    }
    
    // Get user info (if available)
    let userTag = `User ${userId}`;
    try {
      const user = await client.users.fetch(userId);
      userTag = user.tag;
    } catch (error) {
      // User not found, use ID instead
    }
    
    // Get user's moderation history
    const modHistoryKey = `guilds.${interaction.guild.id}.users.${userId}.moderation`;
    let modHistory = await get(modHistoryKey) || [];
    
    // Add new unban action
    const action = {
      type: 'unban',
      moderator: interaction.user.tag,
      reason: reason,
      timestamp: new Date().toISOString()
    };
    
    modHistory.push(action);
    await push(modHistoryKey, action);
    
    // Reply to moderator
    await interaction.reply({ 
      content: `✅ Unbanned ${userTag} for: ${reason}`, 
      ephemeral: true 
    });
    
    // Log the action
    const { logModerationAction } = require('../utils/moderation');
    await logModerationAction({ 
      author: { id: userId, tag: userTag }, 
      guild: interaction.guild, 
      channel: interaction.channel 
    }, `Unban: ${reason}`, client);
  },
};