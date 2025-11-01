const { EmbedBuilder } = require('discord.js');
const { get } = require('./database');

/**
 * Generate moderation report for a guild
 * @param {string} guildId - The guild ID
 * @returns {Promise<Object>} The moderation report
 */
async function generateModReport(guildId) {
  // Get all users in the guild
  const guildData = await get(`guilds.${guildId}`) || {};
  const users = guildData.users || {};
  
  // Collect moderation statistics
  const report = {
    totalActions: 0,
    actionsByType: {},
    mostModeratedUsers: [],
    topModerators: {},
    recentActions: []
  };
  
  // Process each user's moderation history
  for (const [userId, userData] of Object.entries(users)) {
    const moderationHistory = userData.moderation || [];
    
    for (const action of moderationHistory) {
      report.totalActions++;
      
      // Count actions by type
      if (!report.actionsByType[action.type]) {
        report.actionsByType[action.type] = 0;
      }
      report.actionsByType[action.type]++;
      
      // Track most moderated users
      const userEntry = report.mostModeratedUsers.find(u => u.userId === userId);
      if (userEntry) {
        userEntry.count++;
      } else {
        report.mostModeratedUsers.push({
          userId: userId,
          count: 1
        });
      }
      
      // Track top moderators
      if (action.moderator && action.moderator !== 'AutoMod') {
        if (!report.topModerators[action.moderator]) {
          report.topModerators[action.moderator] = 0;
        }
        report.topModerators[action.moderator]++;
      }
      
      // Track recent actions (last 10)
      report.recentActions.push({
        userId: userId,
        ...action
      });
    }
  }
  
  // Sort most moderated users
  report.mostModeratedUsers.sort((a, b) => b.count - a.count);
  report.mostModeratedUsers = report.mostModeratedUsers.slice(0, 10);
  
  // Sort recent actions by timestamp
  report.recentActions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  report.recentActions = report.recentActions.slice(0, 10);
  
  return report;
}

/**
 * Generate moderation analytics for a guild
 * @param {string} guildId - The guild ID
 * @returns {Promise<Object>} The moderation analytics
 */
async function generateModAnalytics(guildId) {
  const report = await generateModReport(guildId);
  
  // Calculate additional analytics
  const analytics = {
    ...report,
    actionsPerDay: {},
    mostActiveDay: null,
    averageActionsPerModerator: 0
  };
  
  // Calculate actions per day
  for (const action of report.recentActions) {
    const date = new Date(action.timestamp).toDateString();
    if (!analytics.actionsPerDay[date]) {
      analytics.actionsPerDay[date] = 0;
    }
    analytics.actionsPerDay[date]++;
  }
  
  // Find most active day
  let maxActions = 0;
  for (const [date, count] of Object.entries(analytics.actionsPerDay)) {
    if (count > maxActions) {
      maxActions = count;
      analytics.mostActiveDay = { date, count };
    }
  }
  
  // Calculate average actions per moderator
  const moderatorCount = Object.keys(report.topModerators).length;
  if (moderatorCount > 0) {
    analytics.averageActionsPerModerator = Math.round(report.totalActions / moderatorCount);
  }
  
  return analytics;
}

/**
 * Create moderation report embed
 * @param {Object} report - The moderation report
 * @param {Guild} guild - The guild
 * @returns {EmbedBuilder} The report embed
 */
function createReportEmbed(report, guild) {
  const embed = new EmbedBuilder()
    .setTitle(`📊 Moderation Report for ${guild.name}`)
    .setColor(0x0099ff)
    .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' })
    .setTimestamp();
  
  // Total actions
  embed.addFields({ 
    name: 'Total Moderation Actions', 
    value: `${report.totalActions}`, 
    inline: true 
  });
  
  // Actions by type
  let actionTypes = '';
  for (const [type, count] of Object.entries(report.actionsByType)) {
    actionTypes += `${type}: ${count}\n`;
  }
  if (actionTypes) {
    embed.addFields({ 
      name: 'Actions by Type', 
      value: actionTypes, 
      inline: true 
    });
  }
  
  // Top moderators
  let topMods = '';
  const sortedMods = Object.entries(report.topModerators)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  for (const [mod, count] of sortedMods) {
    topMods += `${mod}: ${count}\n`;
  }
  if (topMods) {
    embed.addFields({ 
      name: 'Top Moderators', 
      value: topMods, 
      inline: true 
    });
  }
  
  // Most moderated users
  let moderatedUsers = '';
  for (const user of report.mostModeratedUsers.slice(0, 5)) {
    moderatedUsers += `<@${user.userId}>: ${user.count}\n`;
  }
  if (moderatedUsers) {
    embed.addFields({ 
      name: 'Most Moderated Users', 
      value: moderatedUsers, 
      inline: false 
    });
  }
  
  return embed;
}

/**
 * Filter moderation cases by criteria
 * @param {string} guildId - The guild ID
 * @param {Object} filter - Filter criteria
 * @returns {Promise<Array>} Filtered moderation cases
 */
async function filterModCases(guildId, filter) {
  const guildData = await get(`guilds.${guildId}`) || {};
  const users = guildData.users || {};
  
  let filteredCases = [];
  
  // Process each user's moderation history
  for (const [userId, userData] of Object.entries(users)) {
    const moderationHistory = userData.moderation || [];
    
    for (const action of moderationHistory) {
      let matches = true;
      
      // Apply filters
      if (filter.type && action.type !== filter.type) {
        matches = false;
      }
      
      if (filter.moderator && action.moderator !== filter.moderator) {
        matches = false;
      }
      
      if (filter.userId && userId !== filter.userId) {
        matches = false;
      }
      
      if (filter.dateFrom) {
        const actionDate = new Date(action.timestamp);
        if (actionDate < new Date(filter.dateFrom)) {
          matches = false;
        }
      }
      
      if (filter.dateTo) {
        const actionDate = new Date(action.timestamp);
        if (actionDate > new Date(filter.dateTo)) {
          matches = false;
        }
      }
      
      if (matches) {
        filteredCases.push({
          userId: userId,
          ...action
        });
      }
    }
  }
  
  // Sort by timestamp
  filteredCases.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  return filteredCases;
}

module.exports = {
  generateModReport,
  generateModAnalytics,
  createReportEmbed,
  filterModCases
};