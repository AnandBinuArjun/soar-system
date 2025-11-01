const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { lookupIP, formatIPResult } = require('../utils/ipLookup');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('iplookup')
    .setDescription('Look up geolocation information for an IP address')
    .addStringOption(option =>
      option.setName('ip')
        .setDescription('The IP address to look up')
        .setRequired(true)),
  async execute(interaction) {
    const ip = interaction.options.getString('ip');
    
    try {
      await interaction.deferReply({ flags: 64 });
      
      // Perform IP lookup
      const data = await lookupIP(ip);
      
      // Create embed with IP lookup results
      const embed = new EmbedBuilder()
        .setTitle(`IP Lookup Results for ${data.query}`)
        .setDescription(formatIPResult(data).replace(`**IP Lookup Results for ${data.query}**\n\n`, ''))
        .setColor(0x0099FF)
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
      
      await interaction.editReply({ embeds: [embed], flags: 64 });
    } catch (error) {
      console.error('IP lookup error:', error);
      
      // Create error embed
      const embed = new EmbedBuilder()
        .setTitle('IP Lookup Failed')
        .setDescription(`❌ Failed to look up IP address \`${ip}\`.\nError: ${error.message}`)
        .setColor(0xFF0000)
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
      
      await interaction.editReply({ embeds: [embed], flags: 64 });
    }
  },
};