const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getUserLevel, calculateXPForLevel } = require('../utils/leveling');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('View your current rank and XP')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to view rank for (defaults to you)')
        .setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    
    // Get user's level and XP
    const { level, xp } = await getUserLevel(interaction.guild.id, user.id);
    
    // Calculate XP needed for next level
    const xpNeeded = calculateXPForLevel(level);
    const xpProgress = xp;
    const xpRemaining = xpNeeded - xpProgress;
    
    // Create rank card embed
    const embed = new EmbedBuilder()
      .setTitle(`${user.tag}'s Rank`)
      .setColor(0x00ff00)
      .setThumbnail(user.displayAvatarURL())
      .addFields(
        { name: 'Level', value: `${level}`, inline: true },
        { name: 'XP', value: `${xpProgress}/${xpNeeded}`, inline: true },
        { name: 'XP to Next Level', value: `${xpRemaining}`, inline: true }
      )
      .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  },
};