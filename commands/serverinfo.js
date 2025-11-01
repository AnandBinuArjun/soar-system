const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Display information about the server'),
  async execute(interaction) {
    const { guild } = interaction;
    const embed = new EmbedBuilder()
      .setTitle(guild.name)
      .setDescription('Server Information')
      .setThumbnail(guild.iconURL())
      .addFields(
        { name: 'Total Members', value: `${guild.memberCount}`, inline: true },
        { name: 'Created On', value: guild.createdAt.toDateString(), inline: true },
        { name: 'Server Owner', value: `<@${guild.ownerId}>`, inline: true },
        { name: 'Total Channels', value: `${guild.channels.cache.size}`, inline: true },
        { name: 'Total Roles', value: `${guild.roles.cache.size}`, inline: true }
      )
      .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  },
};