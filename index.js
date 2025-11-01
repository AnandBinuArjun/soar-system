const { Client, GatewayIntentBits, Collection, ActivityType, Events } = require('discord.js');
require('dotenv').config(); // Load environment variables
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./utils/configManager');
const { loadDatabase, logActivity } = require('./utils/database');
const { generateRichPresence } = require('./utils/systemMonitor');
const { checkGlobalBanOnJoin } = require('./utils/globalBan');
const { checkRaidSignature } = require('./utils/antiRaid');

// Create a new client instance
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageTyping,
    GatewayIntentBits.GuildMessageTyping,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildVoiceStates
  ]
});

// Collections for commands and cooldowns
client.commands = new Collection();
client.cooldowns = new Collection();
client.database = null; // Will hold our persistent database
client.spamData = {}; // Will hold spam detection data
client.config = null; // Will hold our configuration

// Load configuration when bot starts
(async () => {
  client.config = await loadConfig();
  console.log('Configuration loaded successfully');
  
  // Load database
  client.database = await loadDatabase();
  console.log('Database loaded successfully');
  
  // Log bot startup
  await logActivity('bot', {
    action: 'startup',
    timestamp: new Date().toISOString()
  });
  
  // Wait for client to be ready before setting up event handlers
  if (client.readyAt) {
    setupEventHandlers(client);
  } else {
    client.once(Events.ClientReady, () => {
      setupEventHandlers(client);
    });
  }
})();

// Update rich presence
async function updateRichPresence(client) {
  // Only update if client is ready
  if (!client.readyAt) return;
  
  try {
    const presence = generateRichPresence(client, client.config.richPresence);
    if (presence) {
      await client.user.setPresence(presence);
    }
  } catch (error) {
    console.error('Failed to update rich presence:', error);
  }
}

// Set up event handlers that depend on config
function setupEventHandlers(client) {
  // Start CFX status monitoring if enabled
  if (client.config.cfx && client.config.cfx.enabled) {
    const { checkCFXStatus } = require('./utils/cfxStatus');
    setInterval(() => {
      checkCFXStatus(client);
    }, client.config.cfx.checkInterval);
  }
  
  // Start rich presence updates if enabled
  if (client.config.richPresence && client.config.richPresence.enabled) {
    updateRichPresence(client);
    setInterval(() => {
      updateRichPresence(client);
    }, client.config.richPresence.updateInterval);
  }
  
  // Start web server
  try {
    const app = require('./web/server.js');
    app.set('client', client);
  } catch (error) {
    console.error('Failed to start web server:', error.message);
  }
  
  // Handle message updates for logging (if enabled)
  if (client.config.logging && client.config.logging.enabled && client.config.logging.events && client.config.logging.events.messageEdit) {
    const { logMessageEdit } = require('./utils/logger');
    
    client.on('messageUpdate', async (oldMessage, newMessage) => {
      await logMessageEdit(oldMessage, newMessage, client);
      
      // Log activity
      await logActivity('userActivities', {
        action: 'message_edited',
        userId: newMessage.author.id,
        guildId: newMessage.guild ? newMessage.guild.id : null,
        channelId: newMessage.channel.id,
        timestamp: new Date().toISOString()
      });
    });
  }

  // Handle message deletes for logging (if enabled)
  if (client.config.logging && client.config.logging.enabled && client.config.logging.events && client.config.logging.events.messageDelete) {
    const { logMessageDelete } = require('./utils/logger');
    
    client.on('messageDelete', async message => {
      await logMessageDelete(message, client);
      
      // Log activity
      await logActivity('userActivities', {
        action: 'message_deleted',
        userId: message.author ? message.author.id : null,
        guildId: message.guild ? message.guild.id : null,
        channelId: message.channel.id,
        timestamp: new Date().toISOString()
      });
    });
  }
}

// Load command files
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  // Set a new item in the Collection with the key as the command name and the value as the exported module
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
  } else {
    console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
  }
}

// Load event files
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

// Handle message events for auto-moderation and auto-responses
const { checkMessage } = require('./utils/moderation');
const { checkAutoResponses } = require('./utils/autoResponder');

client.on('messageCreate', async message => {
  // Skip bot messages
  if (message.author.bot) return;
  
  // Log user activity
  await logActivity('userActivities', {
    action: 'message_sent',
    userId: message.author.id,
    guildId: message.guild ? message.guild.id : null,
    channelId: message.channel.id,
    timestamp: new Date().toISOString()
  });
  
  // Check for moderation violations (if enabled)
  if (client.config && (
      (client.config.moderation && client.config.moderation.spam && client.config.moderation.spam.enabled) || 
      (client.config.moderation && client.config.moderation.badWords && client.config.moderation.badWords.enabled) ||
      (client.config.moderation && client.config.moderation.links && client.config.moderation.links.enabled) ||
      (client.config.moderation && client.config.moderation.invites && client.config.moderation.invites.enabled) ||
      (client.config.moderation && client.config.moderation.emojis && client.config.moderation.emojis.enabled))) {
    await checkMessage(message, client);
  }
  
  // Check for raid signatures (only if anti-raid is enabled)
  if (client.config && client.config.antiRaid && client.config.antiRaid.enabled) {
    const { handleMemberJoin } = require('./utils/antiRaid');
    // Note: This check is for message content that might indicate raid activity
    // The actual member join handling is in the guildMemberAdd event
  }
  
  // Check for auto-responses
  await checkAutoResponses(message, client);
});

// Handle member join events
client.on('guildMemberAdd', async member => {
  // Check for global bans
  await checkGlobalBanOnJoin(member, client);
  
  // Handle anti-raid system
  const { handleMemberJoin } = require('./utils/antiRaid');
  await handleMemberJoin(member, client);
  
  // Send welcome message
  const { sendWelcomeMessage } = require('./utils/welcome');
  await sendWelcomeMessage(member, client);
  
  // Send verification if enabled
  const { sendVerification } = require('./utils/verification');
  await sendVerification(member, client);
  
  // Log user join activity
  await logActivity('userJoins', {
    userId: member.id,
    guildId: member.guild.id,
    timestamp: new Date().toISOString(),
    accountAge: Date.now() - member.user.createdTimestamp
  });
});

// Handle member leave events
client.on('guildMemberRemove', async member => {
  // Log user leave activity
  await logActivity('userLeaves', {
    userId: member.id,
    guildId: member.guild.id,
    timestamp: new Date().toISOString()
  });
});

// Handle audit log events
client.on(Events.GuildAuditLogEntryCreate, async (auditLogEntry, guild) => {
  const { 
    logRoleChange, 
    logChannelChange, 
    monitorWebhooks, 
    monitorIntegrations 
  } = require('./utils/auditLogs');
  
  switch (auditLogEntry.actionType) {
    case 'ROLE_CREATE':
    case 'ROLE_UPDATE':
    case 'ROLE_DELETE':
      await logRoleChange(auditLogEntry, guild, client);
      break;
      
    case 'CHANNEL_CREATE':
    case 'CHANNEL_DELETE':
      await logChannelChange(auditLogEntry, guild, client);
      break;
      
    case 'WEBHOOK_CREATE':
    case 'WEBHOOK_UPDATE':
    case 'WEBHOOK_DELETE':
      await monitorWebhooks(auditLogEntry, guild, client);
      break;
      
    case 'INTEGRATION_CREATE':
    case 'INTEGRATION_UPDATE':
    case 'INTEGRATION_DELETE':
      await monitorIntegrations(auditLogEntry, guild, client);
      break;
  }
});

// Login to Discord with your client's token
client.login(process.env.DISCORD_TOKEN);