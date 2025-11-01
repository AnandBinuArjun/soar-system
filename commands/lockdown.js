const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { lockdownChannel, unlockChannel, getLockdownSettings } = require('../utils/antiRaid');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lockdown')
    .setDescription('Lockdown a channel to prevent @everyone from sending messages')
    .addSubcommand(subcommand =>
      subcommand
        .setName('enable')
        .setDescription('Enable lockdown on a channel')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to lockdown (defaults to current channel)')
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('disable')
        .setDescription('Disable lockdown on a channel')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to unlock (defaults to current channel)')
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('status')
        .setDescription('Check lockdown status for a channel')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to check (defaults to current channel)')
            .setRequired(false)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    
    // Validate that the channel is a text channel
    if (!channel.isTextBased()) {
      return await interaction.reply({ 
        content: '❌ Please select a text channel.', 
        ephemeral: true 
      });
    }
    
    if (subcommand === 'enable') {
      // Enable lockdown
      const success = await lockdownChannel(channel, interaction.member, client);
      
      if (success) {
        await interaction.reply({ 
          content: `✅ Channel ${channel.toString()} has been locked down. @everyone can no longer send messages.`, 
          ephemeral: true 
        });
        
        // Send public announcement in the channel
        try {
          await channel.send(`📢 This channel has been locked down by ${interaction.user.tag}. Only moderators can send messages.`);
        } catch (error) {
          console.error('Failed to send lockdown announcement:', error);
        }
      } else {
        await interaction.reply({ 
          content: `❌ Failed to lockdown channel ${channel.toString()}.`, 
          ephemeral: true 
        });
      }
    } else if (subcommand === 'disable') {
      // Disable lockdown
      const success = await unlockChannel(channel, interaction.member, client);
      
      if (success) {
        await interaction.reply({ 
          content: `✅ Channel ${channel.toString()} has been unlocked.`, 
          ephemeral: true 
        });
        
        // Send public announcement in the channel
        try {
          await channel.send(`📢 This channel has been unlocked by ${interaction.user.tag}. Everyone can now send messages.`);
        } catch (error) {
          console.error('Failed to send unlock announcement:', error);
        }
      } else {
        await interaction.reply({ 
          content: `❌ Failed to unlock channel ${channel.toString()}.`, 
          ephemeral: true 
        });
      }
    } else if (subcommand === 'status') {
      // Check lockdown status
      const lockdownKey = `guilds.${interaction.guild.id}.channelLockdowns.${channel.id}`;
      const lockdownData = await get(lockdownKey) || { locked: false };
      
      if (lockdownData.locked) {
        const moderator = interaction.guild.members.cache.get(lockdownData.moderator);
        const timestamp = new Date(lockdownData.timestamp).toLocaleString();
        
        await interaction.reply({ 
          content: `🔒 **Lockdown Status for ${channel.toString()}:**\n` +
                  `Status: **Active**\n` +
                  `Moderator: ${moderator ? moderator.user.tag : 'Unknown'}\n` +
                  `Since: ${timestamp}`, 
          ephemeral: true 
        });
      } else {
        await interaction.reply({ 
          content: `🔓 **Lockdown Status for ${channel.toString()}:**\n` +
                  `Status: **Inactive**`, 
          ephemeral: true 
        });
      }
    }
  },
};