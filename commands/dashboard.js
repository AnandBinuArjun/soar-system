const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { createModerationButtons, createUserManagementButtons, createServerManagementButtons } = require('../utils/buttons');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dashboard')
    .setDescription('Open the bot dashboard with quick access to all functions'),
  async execute(interaction, client) {
    const embed = new EmbedBuilder()
      .setTitle('🤖 Bot Dashboard')
      .setDescription('Welcome to the bot dashboard! Use the buttons below to quickly access various functions.')
      .setColor(0x0099ff)
      .addFields(
        { name: 'Moderation', value: 'Quickly moderate users with warn, mute, kick, or ban actions', inline: false },
        { name: 'User Management', value: 'View user info, moderation logs, and rank information', inline: false },
        { name: 'Server Management', value: 'Access server info, moderation reports, and settings', inline: false },
        { name: 'Verification', value: 'Manage user verification processes', inline: false },
        { name: 'CFX Monitoring', value: 'Check CFX.re status and incidents', inline: false },
        { name: 'Lockdown', value: 'Lock or unlock channels', inline: false }
      )
      .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
      .setTimestamp();
    
    // Create button rows
    const modButtons = createModerationButtons(interaction.user.id, interaction.guild.id);
    const userButtons = createUserManagementButtons(interaction.user.id, interaction.guild.id);
    const serverButtons = createServerManagementButtons(interaction.guild.id);
    
    await interaction.reply({ 
      embeds: [embed],
      components: [modButtons, userButtons, serverButtons],
      ephemeral: true
    });
  },
};