const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { increment } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dm')
    .setDescription('Send a DM to a specific user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to DM')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('message')
        .setDescription('The message to send')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const message = interaction.options.getString('message');
    
    try {
      await user.send(`**Message from ${interaction.user.tag}**:\n${message}`);
      
      // Increment DM counter
      if (client.database) {
        await increment('statistics.totalDMsSent');
      }
      
      await interaction.reply({ content: `✅ Successfully sent DM to ${user.tag}`, ephemeral: true });
    } catch (error) {
      console.error(`Failed to send DM:`, error);
      await interaction.reply({ content: `❌ Failed to send DM to ${user.tag}`, ephemeral: true });
    }
  },
};