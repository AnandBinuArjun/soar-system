const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { get } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('modlogs')
    .setDescription('View moderation logs for a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to view logs for')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    
    // Get user's moderation history
    const modHistoryKey = `guilds.${interaction.guild.id}.users.${user.id}.moderation`;
    const modHistory = await get(modHistoryKey) || [];
    
    if (modHistory.length === 0) {
      return await interaction.reply({ 
        content: `${user.tag} has no moderation history.`, 
        ephemeral: true 
      });
    }
    
    // Create embed with moderation history
    const embed = new EmbedBuilder()
      .setTitle(`Moderation Logs for ${user.tag}`)
      .setColor(0x0099ff)
      .setDescription(`Showing ${modHistory.length} moderation actions`)
      .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
    
    // Add fields for each moderation action (limit to 20 for Discord embed limits)
    const recentActions = modHistory.slice(-20);
    recentActions.forEach((action, index) => {
      const timestamp = new Date(action.timestamp).toLocaleString();
      const value = `**Type:** ${action.type}\n**Moderator:** ${action.moderator}\n**Reason:** ${action.reason}\n**Date:** ${timestamp}`;
      
      embed.addFields({ 
        name: `Action #${modHistory.length - recentActions.length + index + 1}`, 
        value: value, 
        inline: false 
      });
    });
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};