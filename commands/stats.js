const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('View bot statistics and information'),
  async execute(interaction, client) {
    // Get statistics from database or use defaults
    const stats = client.database ? client.database.statistics : {
      totalDMsSent: 0,
      totalCommandsExecuted: 0,
      uptimeHistory: []
    };
    
    // Calculate uptime
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    const uptimeString = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    
    // Get restart count
    const restartCount = stats.uptimeHistory ? stats.uptimeHistory.length : 0;
    
    const embed = new EmbedBuilder()
      .setTitle('Bot Statistics')
      .setDescription('Current statistics and information about the bot')
      .addFields(
        { name: 'Total DMs Sent', value: `${stats.totalDMsSent || 0}`, inline: true },
        { name: 'Commands Executed', value: `${stats.totalCommandsExecuted || 0}`, inline: true },
        { name: 'Uptime', value: uptimeString, inline: true },
        { name: 'Restarts', value: `${restartCount}`, inline: true },
        { name: 'Servers', value: `${client.guilds.cache.size}`, inline: true },
        { name: 'Users', value: `${client.users.cache.size}`, inline: true }
      )
      .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  },
};