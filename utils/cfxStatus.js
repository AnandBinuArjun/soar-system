const { EmbedBuilder } = require('discord.js');
const { get, set, logActivity } = require('./database');

/**
 * Fetch CFX.re status from their status page API
 * @returns {Promise<Object>} Status data
 */
async function fetchCFXStatus() {
  try {
    const response = await fetch('https://status.cfx.re/api/v2/status.json');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching CFX status:', error);
    return null;
  }
}

/**
 * Fetch CFX.re incidents from their status page API
 * @returns {Promise<Array>} Incidents data
 */
async function fetchCFXIncidents() {
  try {
    const response = await fetch('https://status.cfx.re/api/v2/incidents.json');
    const data = await response.json();
    return data.incidents || [];
  } catch (error) {
    console.error('Error fetching CFX incidents:', error);
    return [];
  }
}

/**
 * Check CFX.re status and send alerts if there are issues
 * @param {Client} client - Discord client
 */
async function checkCFXStatus(client) {
  // Check if CFX monitoring is enabled
  if (!client.config.cfx.enabled) return;
  
  try {
    // Fetch current status
    const statusData = await fetchCFXStatus();
    if (!statusData) return;
    
    // Get previous status from database
    const previousStatus = await get('cfx.previousStatus') || 'unknown';
    const currentStatus = statusData.status.indicator;
    
    // Update status in database
    await set('cfx.previousStatus', currentStatus);
    
    // Log activity
    await logActivity('cfxMonitoring', {
      action: 'status_check',
      previousStatus,
      currentStatus,
      timestamp: new Date().toISOString()
    });
    
    // If status changed, send alert
    if (previousStatus !== currentStatus) {
      await sendStatusAlert(client, statusData, previousStatus, currentStatus);
    }
    
    // Check for ongoing incidents
    const incidents = await fetchCFXIncidents();
    const recentIncidents = incidents.filter(incident => {
      const incidentDate = new Date(incident.created_at);
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      return incidentDate > oneHourAgo;
    });
    
    // Send alerts for new incidents
    for (const incident of recentIncidents) {
      const incidentKey = `cfx.incidents.${incident.id}`;
      const alreadyNotified = await get(incidentKey);
      
      if (!alreadyNotified) {
        await sendIncidentAlert(client, incident);
        await set(incidentKey, true);
        
        // Log activity
        await logActivity('cfxMonitoring', {
          action: 'incident_alert',
          incidentId: incident.id,
          incidentName: incident.name,
          status: incident.status
        });
      }
    }
  } catch (error) {
    console.error('Error checking CFX status:', error);
    
    // Log activity
    await logActivity('cfxMonitoring', {
      action: 'error',
      error: error.message
    });
  }
}

/**
 * Send status change alert to configured channels
 * @param {Client} client - Discord client
 * @param {Object} statusData - Status data
 * @param {string} previousStatus - Previous status
 * @param {string} currentStatus - Current status
 */
async function sendStatusAlert(client, statusData, previousStatus, currentStatus) {
  // Get all guilds with CFX monitoring enabled
  const guilds = await get('guilds') || {};
  
  for (const [guildId, guildData] of Object.entries(guilds)) {
    if (guildData.cfx && guildData.cfx.enabled && guildData.cfx.channel) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;
      
      const channel = guild.channels.cache.get(guildData.cfx.channel);
      if (!channel) continue;
      
      // Determine color based on status
      let color = 0x00ff00; // Green for operational
      if (currentStatus === 'minor') color = 0xffff00; // Yellow for minor
      if (currentStatus === 'major') color = 0xff9900; // Orange for major
      if (currentStatus === 'critical') color = 0xff0000; // Red for critical
      
      const embed = new EmbedBuilder()
        .setTitle('CFX.re Status Update')
        .setDescription(`CFX.re status has changed from **${previousStatus}** to **${currentStatus}**`)
        .setColor(color)
        .addFields(
          { name: 'Current Status', value: statusData.status.description, inline: true },
          { name: 'Last Updated', value: new Date(statusData.status.updated_at).toLocaleString(), inline: true }
        )
        .setFooter({ text: 'CFX.re Status Monitoring' })
        .setTimestamp();
      
      try {
        await channel.send({ embeds: [embed] });
      } catch (error) {
        console.error(`Failed to send status alert to ${guild.name}:`, error);
      }
    }
  }
  
  // Log activity
  await logActivity('cfxMonitoring', {
    action: 'status_alert',
    previousStatus,
    currentStatus
  });
}

/**
 * Send incident alert to configured channels
 * @param {Client} client - Discord client
 * @param {Object} incident - Incident data
 */
async function sendIncidentAlert(client, incident) {
  // Get all guilds with CFX monitoring enabled
  const guilds = await get('guilds') || {};
  
  for (const [guildId, guildData] of Object.entries(guilds)) {
    if (guildData.cfx && guildData.cfx.enabled && guildData.cfx.channel) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) continue;
      
      const channel = guild.channels.cache.get(guildData.cfx.channel);
      if (!channel) continue;
      
      // Determine color based on incident status
      let color = 0xffff00; // Yellow for investigating
      if (incident.status === 'identified') color = 0xff9900; // Orange for identified
      if (incident.status === 'monitoring') color = 0x0099ff; // Blue for monitoring
      if (incident.status === 'resolved') color = 0x00ff00; // Green for resolved
      
      const embed = new EmbedBuilder()
        .setTitle(`CFX.re Incident: ${incident.name}`)
        .setDescription(incident.shortlink ? `[View Incident Details](${incident.shortlink})` : 'No details available')
        .setColor(color)
        .addFields(
          { name: 'Status', value: incident.status, inline: true },
          { name: 'Created', value: new Date(incident.created_at).toLocaleString(), inline: true },
          { name: 'Impact', value: incident.impact, inline: true }
        )
        .setFooter({ text: 'CFX.re Status Monitoring' })
        .setTimestamp();
      
      try {
        await channel.send({ embeds: [embed] });
      } catch (error) {
        console.error(`Failed to send incident alert to ${guild.name}:`, error);
      }
    }
  }
}

/**
 * Set CFX monitoring settings for a guild
 * @param {string} guildId - Guild ID
 * @param {Object} settings - Monitoring settings
 */
async function setCFXSettings(guildId, settings) {
  const guildKey = `guilds.${guildId}.cfx`;
  await set(guildKey, settings);
  
  // Log activity
  await logActivity('cfxMonitoring', {
    action: 'settings_updated',
    guildId: guildId,
    settings: settings
  });
}

/**
 * Get CFX monitoring settings for a guild
 * @param {string} guildId - Guild ID
 * @returns {Promise<Object>} Monitoring settings
 */
async function getCFXSettings(guildId) {
  const guildKey = `guilds.${guildId}.cfx`;
  return await get(guildKey) || { enabled: false };
}

// Export fetchCFXStatus for use in commands
checkCFXStatus.fetchCFXStatus = fetchCFXStatus;

module.exports = {
  checkCFXStatus,
  setCFXSettings,
  getCFXSettings
};