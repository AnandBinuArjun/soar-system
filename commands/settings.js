const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { get, set } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('settings')
    .setDescription('View or modify bot settings')
    .addSubcommand(subcommand =>
      subcommand
        .setName('view')
        .setDescription('View current bot settings'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('set')
        .setDescription('Modify a bot setting')
        .addStringOption(option =>
          option.setName('setting')
            .setDescription('The setting to modify')
            .setRequired(true)
            .addChoices(
              { name: 'Auto DM New Members', value: 'autoDMNewMembers' },
              { name: 'Forward DMs to Owner', value: 'forwardDMsToOwner' },
              { name: 'Welcome Message', value: 'welcomeMessage' },
              { name: 'Leave Message', value: 'leaveMessage' }
            ))
        .addStringOption(option =>
          option.setName('value')
            .setDescription('The new value for the setting')
            .setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'view') {
      // View current settings
      const settings = client.database ? client.database.settings : {
        autoDMNewMembers: true,
        forwardDMsToOwner: false,
        welcomeMessage: "Welcome to the server! Enjoy your stay!",
        leaveMessage: "Goodbye! We'll miss you!"
      };
      
      const embed = new EmbedBuilder()
        .setTitle('Bot Settings')
        .setDescription('Current configuration for the bot')
        .addFields(
          { name: 'Auto DM New Members', value: settings.autoDMNewMembers ? '✅ Enabled' : '❌ Disabled', inline: false },
          { name: 'Forward DMs to Owner', value: settings.forwardDMsToOwner ? '✅ Enabled' : '❌ Disabled', inline: false },
          { name: 'Welcome Message', value: `\`${settings.welcomeMessage}\``, inline: false },
          { name: 'Leave Message', value: `\`${settings.leaveMessage}\``, inline: false }
        )
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
      
      await interaction.reply({ embeds: [embed], ephemeral: true });
    } else if (subcommand === 'set') {
      // Modify a setting
      const setting = interaction.options.getString('setting');
      const value = interaction.options.getString('value');
      
      // Process boolean values
      let processedValue = value;
      if (value.toLowerCase() === 'true') processedValue = true;
      if (value.toLowerCase() === 'false') processedValue = false;
      
      // Update in database if available
      if (client.database) {
        await set(`settings.${setting}`, processedValue);
        // Update the in-memory database
        client.database.settings[setting] = processedValue;
      }
      
      await interaction.reply({ content: `✅ Setting \`${setting}\` updated to \`${processedValue}\``, ephemeral: true });
    }
  },
};