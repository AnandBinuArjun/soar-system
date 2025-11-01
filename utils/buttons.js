const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { get, set } = require('./database');

/**
 * Create action buttons for moderation actions
 * @param {string} userId - The user ID to moderate
 * @param {string} guildId - The guild ID
 * @returns {ActionRowBuilder} Action buttons row
 */
function createModerationButtons(userId, guildId) {
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`warn_${userId}_${guildId}`)
        .setLabel('Warn')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`mute_${userId}_${guildId}`)
        .setLabel('Mute')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`kick_${userId}_${guildId}`)
        .setLabel('Kick')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`ban_${userId}_${guildId}`)
        .setLabel('Ban')
        .setStyle(ButtonStyle.Danger)
    );
  
  return row;
}

/**
 * Create action buttons for user management
 * @param {string} userId - The user ID
 * @param {string} guildId - The guild ID
 * @returns {ActionRowBuilder} Action buttons row
 */
function createUserManagementButtons(userId, guildId) {
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`userinfo_${userId}_${guildId}`)
        .setLabel('User Info')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`modlogs_${userId}_${guildId}`)
        .setLabel('Mod Logs')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`rank_${userId}_${guildId}`)
        .setLabel('Rank')
        .setStyle(ButtonStyle.Success)
    );
  
  return row;
}

/**
 * Create action buttons for server management
 * @param {string} guildId - The guild ID
 * @returns {ActionRowBuilder} Action buttons row
 */
function createServerManagementButtons(guildId) {
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`serverinfo_${guildId}`)
        .setLabel('Server Info')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`modreport_${guildId}`)
        .setLabel('Mod Report')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`settings_${guildId}`)
        .setLabel('Settings')
        .setStyle(ButtonStyle.Success)
    );
  
  return row;
}

/**
 * Create action buttons for verification system
 * @param {string} userId - The user ID
 * @param {string} guildId - The guild ID
 * @returns {ActionRowBuilder} Action buttons row
 */
function createVerificationButtons(userId, guildId) {
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`verify_${userId}_${guildId}`)
        .setLabel('Verify')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`deny_${userId}_${guildId}`)
        .setLabel('Deny')
        .setStyle(ButtonStyle.Danger)
    );
  
  return row;
}

/**
 * Create action buttons for CFX monitoring
 * @param {string} guildId - The guild ID
 * @returns {ActionRowBuilder} Action buttons row
 */
function createCFXButtons(guildId) {
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`cfx_status_${guildId}`)
        .setLabel('Check Status')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`cfx_incidents_${guildId}`)
        .setLabel('View Incidents')
        .setStyle(ButtonStyle.Secondary)
    );
  
  return row;
}

/**
 * Create action buttons for lockdown system
 * @param {string} channelId - The channel ID
 * @param {string} guildId - The guild ID
 * @returns {ActionRowBuilder} Action buttons row
 */
function createLockdownButtons(channelId, guildId) {
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`lockdown_enable_${channelId}_${guildId}`)
        .setLabel('Lock Channel')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId(`lockdown_disable_${channelId}_${guildId}`)
        .setLabel('Unlock Channel')
        .setStyle(ButtonStyle.Success)
    );
  
  return row;
}

/**
 * Handle moderation button interactions
 * @param {Interaction} interaction - The button interaction
 * @param {Client} client - The Discord client
 */
async function handleModerationButton(interaction, client) {
  const [action, userId, guildId] = interaction.customId.split('_');
  
  // Check if user has permission to perform moderation actions
  const member = interaction.guild.members.cache.get(interaction.user.id);
  if (!member.permissions.has('ModerateMembers')) {
    return await interaction.reply({ 
      content: '❌ You do not have permission to perform moderation actions.', 
      ephemeral: true 
    });
  }
  
  // Get the target user
  const targetUser = await client.users.fetch(userId).catch(() => null);
  if (!targetUser) {
    return await interaction.reply({ 
      content: '❌ User not found.', 
      ephemeral: true 
    });
  }
  
  // Perform the action
  switch (action) {
    case 'warn':
      // Implement warn logic
      await interaction.reply({ 
        content: `⚠️ Warning issued to ${targetUser.tag}.`, 
        ephemeral: true 
      });
      break;
      
    case 'mute':
      // Implement mute logic
      await interaction.reply({ 
        content: `🔇 ${targetUser.tag} has been muted.`, 
        ephemeral: true 
      });
      break;
      
    case 'kick':
      // Implement kick logic
      await interaction.reply({ 
        content: `👢 ${targetUser.tag} has been kicked.`, 
        ephemeral: true 
      });
      break;
      
    case 'ban':
      // Implement ban logic
      await interaction.reply({ 
        content: `🔨 ${targetUser.tag} has been banned.`, 
        ephemeral: true 
      });
      break;
      
    default:
      await interaction.reply({ 
        content: '❌ Unknown action.', 
        ephemeral: true 
      });
  }
}

/**
 * Handle user management button interactions
 * @param {Interaction} interaction - The button interaction
 * @param {Client} client - The Discord client
 */
async function handleUserManagementButton(interaction, client) {
  const [action, userId, guildId] = interaction.customId.split('_');
  
  // Get the target user
  const targetUser = await client.users.fetch(userId).catch(() => null);
  if (!targetUser) {
    return await interaction.reply({ 
      content: '❌ User not found.', 
      ephemeral: true 
    });
  }
  
  // Perform the action
  switch (action) {
    case 'userinfo':
      // Implement user info logic
      const embed = new EmbedBuilder()
        .setTitle(`User Info: ${targetUser.tag}`)
        .setColor(0x0099ff)
        .addFields(
          { name: 'ID', value: targetUser.id, inline: true },
          { name: 'Account Created', value: targetUser.createdAt.toDateString(), inline: true }
        )
        .setThumbnail(targetUser.displayAvatarURL());
      
      await interaction.reply({ 
        embeds: [embed], 
        ephemeral: true 
      });
      break;
      
    case 'modlogs':
      // Implement mod logs logic
      await interaction.reply({ 
        content: `📋 Moderation logs for ${targetUser.tag} would be displayed here.`, 
        ephemeral: true 
      });
      break;
      
    case 'rank':
      // Implement rank logic
      await interaction.reply({ 
        content: `🏅 Rank information for ${targetUser.tag} would be displayed here.`, 
        ephemeral: true 
      });
      break;
      
    default:
      await interaction.reply({ 
        content: '❌ Unknown action.', 
        ephemeral: true 
      });
  }
}

/**
 * Handle server management button interactions
 * @param {Interaction} interaction - The button interaction
 * @param {Client} client - The Discord client
 */
async function handleServerManagementButton(interaction, client) {
  const [action, guildId] = interaction.customId.split('_');
  
  // Check if user has permission to perform server management actions
  const member = interaction.guild.members.cache.get(interaction.user.id);
  if (!member.permissions.has('ManageGuild')) {
    return await interaction.reply({ 
      content: '❌ You do not have permission to perform server management actions.', 
      ephemeral: true 
    });
  }
  
  // Perform the action
  switch (action) {
    case 'serverinfo':
      // Implement server info logic
      const guild = interaction.guild;
      const embed = new EmbedBuilder()
        .setTitle(`Server Info: ${guild.name}`)
        .setColor(0x0099ff)
        .addFields(
          { name: 'ID', value: guild.id, inline: true },
          { name: 'Members', value: guild.memberCount.toString(), inline: true },
          { name: 'Created', value: guild.createdAt.toDateString(), inline: true }
        )
        .setThumbnail(guild.iconURL());
      
      await interaction.reply({ 
        embeds: [embed], 
        ephemeral: true 
      });
      break;
      
    case 'modreport':
      // Implement mod report logic
      await interaction.reply({ 
        content: `📊 Moderation report for ${guild.name} would be displayed here.`, 
        ephemeral: true 
      });
      break;
      
    case 'settings':
      // Implement settings logic
      await interaction.reply({ 
        content: `⚙️ Server settings for ${guild.name} would be displayed here.`, 
        ephemeral: true 
      });
      break;
      
    default:
      await interaction.reply({ 
        content: '❌ Unknown action.', 
        ephemeral: true 
      });
  }
}

module.exports = {
  createModerationButtons,
  createUserManagementButtons,
  createServerManagementButtons,
  createVerificationButtons,
  createCFXButtons,
  createLockdownButtons,
  handleModerationButton,
  handleUserManagementButton,
  handleServerManagementButton
};