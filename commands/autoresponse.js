const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { addAutoResponse, removeAutoResponse, getAutoResponses } = require('../utils/autoResponder');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autoresponse')
    .setDescription('Manage auto-responses')
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add a new auto-response')
        .addStringOption(option =>
          option.setName('trigger')
            .setDescription('The trigger phrase')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('response')
            .setDescription('The response message')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Remove an auto-response')
        .addStringOption(option =>
          option.setName('trigger')
            .setDescription('The trigger phrase to remove')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('List all auto-responses'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'add') {
      const trigger = interaction.options.getString('trigger');
      const response = interaction.options.getString('response');
      
      // Add the auto-response
      await addAutoResponse(interaction.guild.id, trigger, response);
      
      await interaction.reply({ 
        content: `✅ Added auto-response: "${trigger}" → "${response}"`, 
        ephemeral: true 
      });
    } else if (subcommand === 'remove') {
      const trigger = interaction.options.getString('trigger');
      
      // Remove the auto-response
      await removeAutoResponse(interaction.guild.id, trigger);
      
      await interaction.reply({ 
        content: `✅ Removed auto-response for trigger: "${trigger}"`, 
        ephemeral: true 
      });
    } else if (subcommand === 'list') {
      // Get all auto-responses
      const autoResponses = await getAutoResponses(interaction.guild.id);
      
      if (autoResponses.length === 0) {
        return await interaction.reply({ 
          content: 'No auto-responses configured for this server.', 
          ephemeral: true 
        });
      }
      
      let responseText = `**Auto-Responses (${autoResponses.length}):**\n\n`;
      for (const response of autoResponses) {
        responseText += `**Trigger:** ${response.trigger}\n**Response:** ${response.response}\n\n`;
      }
      
      await interaction.reply({ 
        content: responseText, 
        ephemeral: true 
      });
    }
  },
};