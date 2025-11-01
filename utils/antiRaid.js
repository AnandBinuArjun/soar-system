const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { get, set, logActivity } = require('./database');

// Anti-raid settings
const ANTI_RAID_SETTINGS = {
  joinThreshold: 10, // Number of joins to trigger anti-raid
  timeWindow: 60000, // Time window in milliseconds (1 minute)
  lockdownDuration: 300000 // Lockdown duration in milliseconds (5 minutes)
};

// Store join events for each guild
const joinEvents = new Map();

/**
 * Handle member join for anti-raid detection
 * @param {GuildMember} member - The member who joined
 * @param {Client} client - The Discord client
 */
async function handleMemberJoin(member, client) {
  const guildId = member.guild.id;
  
  // Log user join activity
  await logActivity('userJoins', {
    userId: member.id,
    guildId: guildId,
    timestamp: new Date().toISOString(),
    accountAge: Date.now() - member.user.createdTimestamp
  });
  
  // Initialize join events for this guild if not exists
  if (!joinEvents.has(guildId)) {
    joinEvents.set(guildId, []);
  }
  
  const guildJoins = joinEvents.get(guildId);
  const now = Date.now();
  
  // Add current join event
  guildJoins.push({
    userId: member.id,
    timestamp: now
  });
  
  // Remove events older than time window
  const recentJoins = guildJoins.filter(join => now - join.timestamp < ANTI_RAID_SETTINGS.timeWindow);
  joinEvents.set(guildId, recentJoins);
  
  // Check if we've exceeded the join threshold
  if (recentJoins.length >= ANTI_RAID_SETTINGS.joinThreshold) {
    await activateLockdown(member.guild, client);
  }
  
  // Check for bot detection
  await checkBotDetection(member, client);
}

/**
 * Activate lockdown mode for a guild
 * @param {Guild} guild - The guild to lockdown
 * @param {Client} client - The Discord client
 */
async function activateLockdown(guild, client) {
  console.log(`Anti-raid activated for guild: ${guild.name}`);
  
  // Log activity
  await logActivity('moderation', {
    action: 'lockdown_activated',
    guildId: guild.id,
    timestamp: new Date().toISOString()
  });
  
  // Get lockdown settings from database
  const lockdownSettings = await get(`guilds.${guild.id}.lockdown`) || {
    enabled: false,
    mode: 'mute', // 'mute' or 'block'
    channels: []
  };
  
  // If lockdown is already enabled, skip
  if (lockdownSettings.enabled) return;
  
  // Enable lockdown
  lockdownSettings.enabled = true;
  lockdownSettings.startTime = Date.now();
  lockdownSettings.endTime = Date.now() + ANTI_RAID_SETTINGS.lockdownDuration;
  
  await set(`guilds.${guild.id}.lockdown`, lockdownSettings);
  
  // Send alert to log channel
  const logChannelId = await get(`guilds.${guild.id}.logChannel`);
  if (logChannelId) {
    const logChannel = guild.channels.cache.get(logChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setTitle('🚨 Anti-Raid Activated')
        .setDescription(`10+ users joined within 1 minute. Activating lockdown mode.`)
        .setColor(0xff0000)
        .addFields(
          { name: 'Mode', value: lockdownSettings.mode === 'mute' ? 'New joins muted' : 'New joins blocked', inline: true },
          { name: 'Duration', value: `${ANTI_RAID_SETTINGS.lockdownDuration / 1000 / 60} minutes`, inline: true }
        )
        .setTimestamp();
      
      try {
        await logChannel.send({ embeds: [embed] });
      } catch (error) {
        console.error('Failed to send anti-raid alert:', error);
      }
    }
  }
  
  // Schedule lockdown end
  setTimeout(() => {
    deactivateLockdown(guild, client);
  }, ANTI_RAID_SETTINGS.lockdownDuration);
}

/**
 * Deactivate lockdown mode for a guild
 * @param {Guild} guild - The guild to deactivate lockdown for
 * @param {Client} client - The Discord client
 */
async function deactivateLockdown(guild, client) {
  console.log(`Deactivating lockdown for guild: ${guild.name}`);
  
  // Log activity
  await logActivity('moderation', {
    action: 'lockdown_deactivated',
    guildId: guild.id,
    timestamp: new Date().toISOString()
  });
  
  // Get lockdown settings
  const lockdownSettings = await get(`guilds.${guild.id}.lockdown`) || {};
  
  // Disable lockdown
  lockdownSettings.enabled = false;
  lockdownSettings.startTime = null;
  lockdownSettings.endTime = null;
  
  await set(`guilds.${guild.id}.lockdown`, lockdownSettings);
  
  // Send alert to log channel
  const logChannelId = await get(`guilds.${guild.id}.logChannel`);
  if (logChannelId) {
    const logChannel = guild.channels.cache.get(logChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setTitle('✅ Lockdown Deactivated')
        .setDescription(`Anti-raid lockdown has been deactivated.`)
        .setColor(0x00ff00)
        .setTimestamp();
      
      try {
        await logChannel.send({ embeds: [embed] });
      } catch (error) {
        console.error('Failed to send lockdown deactivation alert:', error);
      }
    }
  }
}

/**
 * Check if a member is flagged as a potential bot
 * @param {GuildMember} member - The member to check
 * @param {Client} client - The Discord client
 */
async function checkBotDetection(member, client) {
  const flags = [];
  
  // Check account age (less than 1 day old)
  const accountAge = Date.now() - member.user.createdTimestamp;
  if (accountAge < 24 * 60 * 60 * 1000) {
    flags.push('New account (< 24 hours)');
  }
  
  // Check for suspicious names
  const suspiciousNames = ['discord', 'admin', 'moderator', 'system', 'bot', 'official'];
  const lowerName = member.user.username.toLowerCase();
  if (suspiciousNames.some(name => lowerName.includes(name))) {
    flags.push('Suspicious username');
  }
  
  // Check for default avatar
  if (member.user.avatar === null) {
    flags.push('Default avatar');
  }
  
  // If any flags, log them
  if (flags.length > 0) {
    console.log(`Potential bot detected: ${member.user.tag} - Flags: ${flags.join(', ')}`);
    
    // Log activity
    await logActivity('moderation', {
      action: 'bot_detected',
      userId: member.id,
      guildId: member.guild.id,
      flags: flags,
      accountAge: accountAge
    });
    
    // Send alert to log channel
    const logChannelId = await get(`guilds.${member.guild.id}.logChannel`);
    if (logChannelId) {
      const logChannel = member.guild.channels.cache.get(logChannelId);
      if (logChannel) {
        const embed = new EmbedBuilder()
          .setTitle('🔍 Potential Bot Detected')
          .setDescription(`User ${member.user.tag} has been flagged for potential bot behavior.`)
          .setColor(0xff9900)
          .addFields(
            { name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
            { name: 'Account Age', value: `${Math.floor(accountAge / (1000 * 60 * 60 * 24))} days`, inline: true },
            { name: 'Flags', value: flags.join(', '), inline: false }
          )
          .setTimestamp();
        
        try {
          await logChannel.send({ embeds: [embed] });
        } catch (error) {
          console.error('Failed to send bot detection alert:', error);
        }
      }
    }
  }
}

/**
 * Lockdown a specific channel
 * @param {Channel} channel - The channel to lockdown
 * @param {GuildMember} moderator - The moderator who initiated the lockdown
 * @param {Client} client - The Discord client
 */
async function lockdownChannel(channel, moderator, client) {
  try {
    // Get the @everyone role
    const everyoneRole = channel.guild.roles.everyone;
    
    // Update channel permissions to deny SEND_MESSAGES for @everyone
    await channel.permissionOverwrites.create(everyoneRole, {
      SendMessages: false
    });
    
    // Store lockdown info in database
    const lockdownKey = `guilds.${channel.guild.id}.channelLockdowns.${channel.id}`;
    await set(lockdownKey, {
      locked: true,
      moderator: moderator.id,
      timestamp: Date.now()
    });
    
    // Log activity
    await logActivity('moderation', {
      action: 'channel_lockdown',
      channelId: channel.id,
      guildId: channel.guild.id,
      moderatorId: moderator.id
    });
    
    return true;
  } catch (error) {
    console.error('Failed to lockdown channel:', error);
    
    // Log activity
    await logActivity('moderation', {
      action: 'channel_lockdown_failed',
      channelId: channel.id,
      guildId: channel.guild.id,
      moderatorId: moderator.id,
      error: error.message
    });
    
    return false;
  }
}

/**
 * Unlock a specific channel
 * @param {Channel} channel - The channel to unlock
 * @param {GuildMember} moderator - The moderator who initiated the unlock
 * @param {Client} client - The Discord client
 */
async function unlockChannel(channel, moderator, client) {
  try {
    // Get the @everyone role
    const everyoneRole = channel.guild.roles.everyone;
    
    // Remove the SEND_MESSAGES permission overwrite for @everyone
    await channel.permissionOverwrites.delete(everyoneRole);
    
    // Remove lockdown info from database
    const lockdownKey = `guilds.${channel.guild.id}.channelLockdowns.${channel.id}`;
    await set(lockdownKey, {
      locked: false,
      moderator: moderator.id,
      timestamp: Date.now()
    });
    
    // Log activity
    await logActivity('moderation', {
      action: 'channel_unlock',
      channelId: channel.id,
      guildId: channel.guild.id,
      moderatorId: moderator.id
    });
    
    return true;
  } catch (error) {
    console.error('Failed to unlock channel:', error);
    
    // Log activity
    await logActivity('moderation', {
      action: 'channel_unlock_failed',
      channelId: channel.id,
      guildId: channel.guild.id,
      moderatorId: moderator.id,
      error: error.message
    });
    
    return false;
  }
}

module.exports = {
  handleMemberJoin,
  activateLockdown,
  deactivateLockdown,
  checkBotDetection,
  lockdownChannel,
  unlockChannel,
  ANTI_RAID_SETTINGS
};