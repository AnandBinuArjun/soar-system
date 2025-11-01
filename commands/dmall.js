const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { increment } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dmall')
    .setDescription('Send a DM to all server members')
    .addStringOption(option =>
      option.setName('message')
        .setDescription('The message to send')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    const message = interaction.options.getString('message');
    const members = await interaction.guild.members.fetch();
    
    await interaction.reply({ content: `Sending DM to ${members.size} members...`, ephemeral: true });
    
    let successCount = 0;
    let failCount = 0;
    
    for (const [id, member] of members) {
      // Skip bot accounts
      if (member.user.bot) continue;
      
      try {
        await member.user.send(`**Message from ${interaction.guild.name}**:\n${message}`);
        successCount++;
      } catch (error) {
        failCount++;
        console.error(`Failed to send DM to ${member.user.tag}:`, error);
      }
      
      // Add delay to prevent rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Increment DM counter by success count
    if (client.database) {
      await increment('statistics.totalDMsSent', successCount);
    }
    
    await interaction.followUp({ 
      content: `DM campaign completed!\n✅ Successfully sent: ${successCount}\n❌ Failed to send: ${failCount}`,
      ephemeral: true
    });
  },
};