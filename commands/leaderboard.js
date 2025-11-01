const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View the server XP leaderboard'),
  async execute(interaction) {
    // In a real implementation, this would query the database for all users
    // For now, we'll create a placeholder leaderboard
    
    const embed = new EmbedBuilder()
      .setTitle(`🏆 ${interaction.guild.name} Leaderboard`)
      .setColor(0xffd700)
      .setDescription('Top 10 most active users')
      .addFields(
        { name: 'Coming Soon', value: 'Leaderboard functionality will be implemented in the next update!' }
      )
      .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  },
};