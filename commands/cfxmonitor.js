const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setCFXSettings, getCFXSettings, fetchCFXStatus } = require('../utils/cfxStatus');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cfxmonitor')
    .setDescription('Configure CFX.re status monitoring')
    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Set up CFX.re status monitoring')
        .addBooleanOption(option =>
          option.setName('enabled')
            .setDescription('Enable or disable monitoring')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to send status alerts to')
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('status')
        .setDescription('Check current CFX.re status'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('settings')
        .setDescription('View current monitoring settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'setup') {
      const enabled = interaction.options.getBoolean('enabled');
      const channel = interaction.options.getChannel('channel');
      
      // Validate channel if provided
      if (channel && !channel.isTextBased()) {
        return await interaction.reply({ 
          content: 'Please select a text channel for status alerts.', 
          ephemeral: true 
        });
      }
      
      // Set monitoring settings
      const settings = {
        enabled: enabled,
        channel: channel ? channel.id : null
      };
      
      await setCFXSettings(interaction.guild.id, settings);
      
      const response = enabled ? 
        `✅ CFX.re status monitoring ${channel ? `enabled in ${channel.toString()}` : 'enabled without a channel (use /cfxmonitor setup to set a channel)'}` : 
        '❌ CFX.re status monitoring disabled';
      
      await interaction.reply({ 
        content: response, 
        ephemeral: true 
      });
    } else if (subcommand === 'status') {
      // Check current CFX.re status
      await interaction.reply({ 
        content: 'Checking CFX.re status... This may take a moment.', 
        ephemeral: true 
      });
      
      try {
        const statusData = await fetchCFXStatus();
        if (!statusData) {
          return await interaction.editReply({ 
            content: '❌ Failed to fetch CFX.re status. Please try again later.' 
          });
        }
        
        const status = statusData.status;
        let color = '🟢'; // Green for operational
        if (status.indicator === 'minor') color = '🟡'; // Yellow for minor
        if (status.indicator === 'major') color = '🟠'; // Orange for major
        if (status.indicator === 'critical') color = '🔴'; // Red for critical
        
        await interaction.editReply({ 
          content: `${color} **CFX.re Status:** ${status.description}\n_Last updated: ${new Date(status.updated_at).toLocaleString()}_` 
        });
      } catch (error) {
        console.error('Error checking CFX status:', error);
        await interaction.editReply({ 
          content: '❌ Failed to fetch CFX.re status. Please try again later.' 
        });
      }
    } else if (subcommand === 'settings') {
      // View current settings
      const settings = await getCFXSettings(interaction.guild.id);
      
      if (!settings.enabled) {
        return await interaction.reply({ 
          content: 'CFX.re status monitoring is currently disabled for this server.', 
          ephemeral: true 
        });
      }
      
      const channel = settings.channel ? 
        `<#${settings.channel}>` : 
        'No channel set (use /cfxmonitor setup to set a channel)';
      
      await interaction.reply({ 
        content: `**CFX.re Monitoring Settings:**\nEnabled: ✅\nChannel: ${channel}`, 
        ephemeral: true 
      });
    }
  },
};