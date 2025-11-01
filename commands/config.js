const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { get, set, saveConfig } = require('../utils/configManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('config')
    .setDescription('Manage bot configuration')
    .addSubcommand(subcommand =>
      subcommand
        .setName('view')
        .setDescription('View current configuration'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('set')
        .setDescription('Set a configuration value')
        .addStringOption(option =>
          option.setName('key')
            .setDescription('Configuration key (e.g., bot.prefix)')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('value')
            .setDescription('Configuration value')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('reset')
        .setDescription('Reset configuration to default'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'view') {
      // Create a formatted view of the configuration
      const config = client.config;
      
      let configText = '**Bot Configuration:**\n```json\n';
      configText += JSON.stringify(config, null, 2);
      configText += '\n```';
      
      // For a more user-friendly view, we can also show key settings
      configText += '\n**Key Settings:**\n';
      configText += `Prefix: \`${config.bot.prefix}\`\n`;
      configText += `Spam Protection: \`${config.moderation.spam.enabled ? '✅ Enabled' : '❌ Disabled'}\`\n`;
      configText += `Leveling System: \`${config.leveling.enabled ? '✅ Enabled' : '❌ Disabled'}\`\n`;
      configText += `Welcome Messages: \`${config.welcome.enabled ? '✅ Enabled' : '❌ Disabled'}\`\n`;
      configText += `CFX Monitoring: \`${config.cfx.enabled ? '✅ Enabled' : '❌ Disabled'}\`\n`;
      
      await interaction.reply({ content: configText, ephemeral: true });
    } else if (subcommand === 'set') {
      const key = interaction.options.getString('key');
      let value = interaction.options.getString('value');
      
      // Convert string values to appropriate types
      if (value === 'true') value = true;
      else if (value === 'false') value = false;
      else if (!isNaN(value)) value = Number(value);
      
      // Validate key exists in default config
      const defaultValue = get(client.config, key);
      if (defaultValue === undefined) {
        return await interaction.reply({ 
          content: `❌ Invalid configuration key: \`${key}\``, 
          ephemeral: true 
        });
      }
      
      // Update configuration
      set(client.config, key, value);
      
      // Save configuration
      await saveConfig(client.config);
      
      await interaction.reply({ 
        content: `✅ Configuration updated: \`${key}\` = \`${value}\``, 
        ephemeral: true 
      });
    } else if (subcommand === 'reset') {
      // Reset to default configuration
      const { DEFAULT_CONFIG } = require('../utils/configManager');
      client.config = DEFAULT_CONFIG;
      
      // Save configuration
      await saveConfig(client.config);
      
      await interaction.reply({ 
        content: '✅ Configuration reset to default values', 
        ephemeral: true 
      });
    }
  },
};