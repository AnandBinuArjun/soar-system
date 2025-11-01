const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setWelcomeSettings, setGoodbyeSettings } = require('../utils/welcome');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Manage welcome messages')
    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Set up welcome messages')
        .addBooleanOption(option =>
          option.setName('enabled')
            .setDescription('Enable or disable welcome messages')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to send welcome messages to')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('message')
            .setDescription('The welcome message (use {user}, {server.name}, {member.count})')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('goodbye')
        .setDescription('Set up goodbye messages')
        .addBooleanOption(option =>
          option.setName('enabled')
            .setDescription('Enable or disable goodbye messages')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to send goodbye messages to')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('message')
            .setDescription('The goodbye message (use {user}, {server.name})')
            .setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'setup') {
      const enabled = interaction.options.getBoolean('enabled');
      const channel = interaction.options.getChannel('channel');
      const message = interaction.options.getString('message');
      
      // Check if channel is a text channel
      if (!channel.isTextBased()) {
        return await interaction.reply({ 
          content: 'Please select a text channel for welcome messages.', 
          ephemeral: true 
        });
      }
      
      // Set welcome settings
      await setWelcomeSettings(interaction.guild.id, {
        enabled: enabled,
        channel: channel.id,
        message: message
      });
      
      await interaction.reply({ 
        content: `✅ Welcome messages ${enabled ? 'enabled' : 'disabled'} in ${channel.toString()}`, 
        ephemeral: true 
      });
    } else if (subcommand === 'goodbye') {
      const enabled = interaction.options.getBoolean('enabled');
      const channel = interaction.options.getChannel('channel');
      const message = interaction.options.getString('message');
      
      // Check if channel is a text channel
      if (!channel.isTextBased()) {
        return await interaction.reply({ 
          content: 'Please select a text channel for goodbye messages.', 
          ephemeral: true 
        });
      }
      
      // Set goodbye settings
      await setGoodbyeSettings(interaction.guild.id, {
        enabled: enabled,
        channel: channel.id,
        message: message
      });
      
      await interaction.reply({ 
        content: `✅ Goodbye messages ${enabled ? 'enabled' : 'disabled'} in ${channel.toString()}`, 
        ephemeral: true 
      });
    }
  },
};