const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { generateModReport, generateModAnalytics, createReportEmbed, filterModCases } = require('../utils/modReports');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('modreport')
    .setDescription('Generate moderation reports and analytics')
    .addSubcommand(subcommand =>
      subcommand
        .setName('summary')
        .setDescription('Generate a summary moderation report'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('analytics')
        .setDescription('Generate detailed moderation analytics'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('filter')
        .setDescription('Filter moderation cases')
        .addStringOption(option =>
          option.setName('type')
            .setDescription('Filter by action type (warn, mute, kick, ban)')
            .setRequired(false))
        .addUserOption(option =>
          option.setName('user')
            .setDescription('Filter by user')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('moderator')
            .setDescription('Filter by moderator')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('from')
            .setDescription('Filter from date (YYYY-MM-DD)')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('to')
            .setDescription('Filter to date (YYYY-MM-DD)')
            .setRequired(false)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'summary') {
      await interaction.deferReply({ ephemeral: true });
      
      try {
        const report = await generateModReport(interaction.guild.id);
        const embed = createReportEmbed(report, interaction.guild);
        
        await interaction.editReply({ embeds: [embed] });
      } catch (error) {
        console.error('Error generating mod report:', error);
        await interaction.editReply({ content: '❌ Failed to generate moderation report.' });
      }
    } else if (subcommand === 'analytics') {
      await interaction.deferReply({ ephemeral: true });
      
      try {
        const analytics = await generateModAnalytics(interaction.guild.id);
        const embed = createReportEmbed(analytics, interaction.guild);
        
        // Add analytics-specific fields
        if (analytics.mostActiveDay) {
          embed.addFields({ 
            name: 'Most Active Day', 
            value: `${analytics.mostActiveDay.date} (${analytics.mostActiveDay.count} actions)`, 
            inline: true 
          });
        }
        
        embed.addFields({ 
          name: 'Avg. Actions per Moderator', 
          value: `${analytics.averageActionsPerModerator}`, 
          inline: true 
        });
        
        await interaction.editReply({ embeds: [embed] });
      } catch (error) {
        console.error('Error generating mod analytics:', error);
        await interaction.editReply({ content: '❌ Failed to generate moderation analytics.' });
      }
    } else if (subcommand === 'filter') {
      await interaction.deferReply({ ephemeral: true });
      
      try {
        const filter = {
          type: interaction.options.getString('type'),
          userId: interaction.options.getUser('user')?.id,
          moderator: interaction.options.getString('moderator'),
          dateFrom: interaction.options.getString('from'),
          dateTo: interaction.options.getString('to')
        };
        
        const filteredCases = await filterModCases(interaction.guild.id, filter);
        
        if (filteredCases.length === 0) {
          return await interaction.editReply({ content: 'No moderation cases found matching your criteria.' });
        }
        
        // Create embed with filtered cases (limit to 10)
        const embed = new EmbedBuilder()
          .setTitle(`🔍 Filtered Moderation Cases for ${interaction.guild.name}`)
          .setColor(0x0099ff)
          .setDescription(`Found ${filteredCases.length} cases matching your criteria. Showing the most recent 10:`)
          .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
          .setTimestamp();
        
        for (const modCase of filteredCases.slice(0, 10)) {
          const user = interaction.guild.members.cache.get(modCase.userId) || { user: { tag: `Unknown User (${modCase.userId})` } };
          const timestamp = new Date(modCase.timestamp).toLocaleString();
          
          embed.addFields({
            name: `${modCase.type} - ${user.user.tag}`,
            value: `**Moderator:** ${modCase.moderator}\n**Reason:** ${modCase.reason}\n**Date:** ${timestamp}`,
            inline: false
          });
        }
        
        await interaction.editReply({ embeds: [embed] });
      } catch (error) {
        console.error('Error filtering mod cases:', error);
        await interaction.editReply({ content: '❌ Failed to filter moderation cases.' });
      }
    }
  },
};