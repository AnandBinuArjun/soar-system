const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { set, get } = require('../utils/database');
const { generateRichPresence } = require('../utils/systemMonitor');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('richpresence')
    .setDescription('Configure bot rich presence settings')
    .addSubcommand(subcommand =>
      subcommand
        .setName('view')
        .setDescription('View current rich presence settings'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('configure')
        .setDescription('Configure rich presence settings')
        .addBooleanOption(option =>
          option.setName('enabled')
            .setDescription('Enable or disable rich presence')
            .setRequired(false))
        .addIntegerOption(option =>
          option.setName('update_interval')
            .setDescription('Update interval in seconds (10-300)')
            .setMinValue(10)
            .setMaxValue(300)
            .setRequired(false))
        .addStringOption(option =>
          option.setName('display_mode')
            .setDescription('Display mode for rich presence')
            .addChoices(
              { name: 'Auto (rotating)', value: 'auto' },
              { name: 'CPU Usage', value: 'cpu' },
              { name: 'Memory Usage', value: 'memory' },
              { name: 'Server Count', value: 'guilds' },
              { name: 'User Count', value: 'users' },
              { name: 'Custom Text', value: 'custom' }
            )
            .setRequired(false))
        .addStringOption(option =>
          option.setName('custom_text')
            .setDescription('Custom text for rich presence (only used with custom mode)')
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('reset')
        .setDescription('Reset rich presence to default settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'view') {
      // Get current settings
      const settings = client.config.richPresence || {
        enabled: true,
        updateInterval: 30000,
        displayMode: 'auto',
        customText: null
      };
      
      await interaction.reply({ 
        content: `**Rich Presence Settings:**\n` +
                `Enabled: ${settings.enabled ? '✅' : '❌'}\n` +
                `Update Interval: ${settings.updateInterval / 1000} seconds\n` +
                `Display Mode: ${settings.displayMode}\n` +
                `Custom Text: ${settings.customText || 'None'}`, 
        ephemeral: true 
      });
    } else if (subcommand === 'configure') {
      // Get current settings
      let settings = client.config.richPresence || {
        enabled: true,
        updateInterval: 30000,
        displayMode: 'auto',
        customText: null
      };
      
      // Update settings based on options
      const enabled = interaction.options.getBoolean('enabled');
      const updateInterval = interaction.options.getInteger('update_interval');
      const displayMode = interaction.options.getString('display_mode');
      const customText = interaction.options.getString('custom_text');
      
      if (enabled !== null) settings.enabled = enabled;
      if (updateInterval) settings.updateInterval = updateInterval * 1000;
      if (displayMode) settings.displayMode = displayMode;
      if (customText) settings.customText = customText;
      
      // Update client config
      client.config.richPresence = settings;
      
      // Save to config file
      const { saveConfig } = require('../utils/configManager');
      await saveConfig(client.config);
      
      // Update presence immediately
      if (settings.enabled) {
        const presence = generateRichPresence(client, settings);
        if (presence) {
          await client.user.setPresence(presence);
        }
      } else {
        // Reset to default presence
        await client.user.setPresence({
          status: 'online',
          activities: [{
            name: 'Discord',
            type: 0
          }]
        });
      }
      
      await interaction.reply({ 
        content: `✅ Rich presence settings updated successfully!`, 
        ephemeral: true 
      });
    } else if (subcommand === 'reset') {
      // Reset to default settings
      const defaultSettings = {
        enabled: true,
        updateInterval: 30000,
        displayMode: 'auto',
        customText: null
      };
      
      // Update client config
      client.config.richPresence = defaultSettings;
      
      // Save to config file
      const { saveConfig } = require('../utils/configManager');
      await saveConfig(client.config);
      
      // Update presence immediately
      const presence = generateRichPresence(client, defaultSettings);
      if (presence) {
        await client.user.setPresence(presence);
      }
      
      await interaction.reply({ 
        content: `✅ Rich presence settings reset to defaults!`, 
        ephemeral: true 
      });
    }
  },
};