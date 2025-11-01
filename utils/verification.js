const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { get, set, logActivity } = require('./database');

// Verification settings
const VERIFICATION_SETTINGS = {
  timeout: 300000, // 5 minutes to complete verification
  maxAttempts: 3 // Maximum verification attempts
};

// Store pending verifications
const pendingVerifications = new Map();

/**
 * Send verification to a new member
 * @param {GuildMember} member - The member to verify
 * @param {Client} client - The Discord client
 */
async function sendVerification(member, client) {
  // Check if verification is enabled for this guild
  const verificationEnabled = await get(`guilds.${member.guild.id}.verification.enabled`) || false;
  if (!verificationEnabled) return;
  
  // Check if member already has verified role
  const verifiedRoleId = await get(`guilds.${member.guild.id}.verification.roleId`);
  if (verifiedRoleId && member.roles.cache.has(verifiedRoleId)) return;
  
  try {
    // Create verification embed
    const embed = new EmbedBuilder()
      .setTitle('Welcome to the Server!')
      .setDescription(`Hello ${member.user.tag}! To gain full access to the server, please complete the verification process.`)
      .setColor(0x0099ff)
      .addFields(
        { name: 'Verification Method', value: 'Click the button below to verify your account', inline: false },
        { name: 'Time Limit', value: 'You have 5 minutes to complete verification', inline: true },
        { name: 'Note', value: 'Failure to verify will result in restricted access', inline: true }
      )
      .setFooter({ text: 'Verification System' })
      .setTimestamp();
    
    // Create verification button
    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`verify_${member.id}`)
          .setLabel('Verify Account')
          .setStyle(ButtonStyle.Success)
      );
    
    // Send DM to member
    const dm = await member.user.send({ embeds: [embed], components: [row] });
    
    // Store pending verification
    pendingVerifications.set(member.id, {
      messageId: dm.id,
      guildId: member.guild.id,
      startTime: Date.now(),
      attempts: 0
    });
    
    // Log activity
    await logActivity('verification', {
      action: 'sent',
      userId: member.id,
      guildId: member.guild.id
    });
    
    // Schedule timeout
    setTimeout(() => {
      handleVerificationTimeout(member, client);
    }, VERIFICATION_SETTINGS.timeout);
    
  } catch (error) {
    console.error(`Failed to send verification to ${member.user.tag}:`, error);
  }
}

/**
 * Handle verification button click
 * @param {Interaction} interaction - The button interaction
 * @param {Client} client - The Discord client
 */
async function handleVerification(interaction, client) {
  const memberId = interaction.customId.split('_')[1];
  
  // Check if this is the right member
  if (interaction.user.id !== memberId) {
    // Log activity
    await logActivity('verification', {
      action: 'denied',
      userId: interaction.user.id,
      targetUserId: memberId,
      reason: 'not_target_user'
    });
    
    return await interaction.reply({ 
      content: '❌ This verification is not for you!', 
      ephemeral: true 
    });
  }
  
  // Get pending verification
  const pending = pendingVerifications.get(memberId);
  if (!pending) {
    // Log activity
    await logActivity('verification', {
      action: 'denied',
      userId: memberId,
      reason: 'expired'
    });
    
    return await interaction.reply({ 
      content: '❌ Verification session expired.', 
      ephemeral: true 
    });
  }
  
  // Get guild and member
  const guild = client.guilds.cache.get(pending.guildId);
  if (!guild) {
    // Log activity
    await logActivity('verification', {
      action: 'denied',
      userId: memberId,
      reason: 'guild_not_found'
    });
    
    return await interaction.reply({ 
      content: '❌ Guild not found.', 
      ephemeral: true 
    });
  }
  
  const member = guild.members.cache.get(memberId);
  if (!member) {
    // Log activity
    await logActivity('verification', {
      action: 'denied',
      userId: memberId,
      reason: 'member_not_found'
    });
    
    return await interaction.reply({ 
      content: '❌ Member not found.', 
      ephemeral: true 
    });
  }
  
  // Assign verified role
  const verifiedRoleId = await get(`guilds.${guild.id}.verification.roleId`);
  if (verifiedRoleId) {
    try {
      await member.roles.add(verifiedRoleId);
    } catch (error) {
      console.error(`Failed to assign verified role to ${member.user.tag}:`, error);
      
      // Log activity
      await logActivity('verification', {
        action: 'failed',
        userId: memberId,
        guildId: guild.id,
        reason: 'role_assignment_failed'
      });
      
      return await interaction.reply({ 
        content: '❌ Failed to assign verified role. Please contact a moderator.', 
        ephemeral: true 
      });
    }
  }
  
  // Remove pending verification
  pendingVerifications.delete(memberId);
  
  // Update database
  await set(`guilds.${guild.id}.users.${memberId}.verified`, true);
  await set(`guilds.${guild.id}.users.${memberId}.verificationTime`, Date.now());
  
  // Log activity
  await logActivity('verification', {
    action: 'completed',
    userId: memberId,
    guildId: guild.id
  });
  
  // Send confirmation
  await interaction.update({ 
    content: '✅ Verification successful! You now have full access to the server.',
    embeds: [],
    components: []
  });
  
  // Send welcome message to system channel
  const systemChannel = guild.systemChannel;
  if (systemChannel) {
    try {
      await systemChannel.send(`🎉 Welcome ${member.user.tag}! They have successfully verified their account.`);
    } catch (error) {
      console.error('Failed to send verification welcome message:', error);
    }
  }
}

/**
 * Handle verification timeout
 * @param {GuildMember} member - The member whose verification timed out
 * @param {Client} client - The Discord client
 */
async function handleVerificationTimeout(member, client) {
  // Check if member is still pending verification
  const pending = pendingVerifications.get(member.id);
  if (!pending) return;
  
  // Remove pending verification
  pendingVerifications.delete(member.id);
  
  // Log activity
  await logActivity('verification', {
    action: 'timeout',
    userId: member.id,
    guildId: member.guild.id
  });
  
  try {
    // Send timeout message
    await member.user.send('⏰ Your verification session has expired. Please rejoin the server to try again.');
  } catch (error) {
    console.error(`Failed to send timeout message to ${member.user.tag}:`, error);
  }
  
  // Log timeout
  const logChannelId = await get(`guilds.${member.guild.id}.logChannel`);
  if (logChannelId) {
    const logChannel = member.guild.channels.cache.get(logChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setTitle('⏰ Verification Timeout')
        .setDescription(`${member.user.tag} failed to complete verification within the time limit.`)
        .setColor(0xff9900)
        .addFields(
          { name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
          { name: 'Guild', value: member.guild.name, inline: true }
        )
        .setTimestamp();
      
      try {
        await logChannel.send({ embeds: [embed] });
      } catch (error) {
        console.error('Failed to send verification timeout log:', error);
      }
    }
  }
}

/**
 * Set verification settings for a guild
 * @param {string} guildId - The guild ID
 * @param {Object} settings - The verification settings
 */
async function setVerificationSettings(guildId, settings) {
  await set(`guilds.${guildId}.verification`, settings);
  
  // Log activity
  await logActivity('verification', {
    action: 'settings_updated',
    guildId: guildId,
    settings: settings
  });
}

/**
 * Get verification settings for a guild
 * @param {string} guildId - The guild ID
 * @returns {Promise<Object>} The verification settings
 */
async function getVerificationSettings(guildId) {
  return await get(`guilds.${guildId}.verification`) || {
    enabled: false,
    roleId: null,
    method: 'button' // 'button', 'captcha', 'quiz'
  };
}

module.exports = {
  sendVerification,
  handleVerification,
  handleVerificationTimeout,
  setVerificationSettings,
  getVerificationSettings,
  pendingVerifications
};