const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setLogChannel } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setlog')
    .setDescription('Set the log channel for the server')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('The channel to send logs to')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    
    // Check if channel is a text channel
    if (!channel.isTextBased()) {
      return await interaction.reply({ 
        content: 'Please select a text channel for logging.', 
        ephemeral: true 
      });
    }
    
    // Set the log channel
    await setLogChannel(interaction.guild.id, channel.id);
    
    await interaction.reply({ 
      content: `✅ Log channel set to ${channel.toString()}`, 
      ephemeral: true 
    });
  },
};