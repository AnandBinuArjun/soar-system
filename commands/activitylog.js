const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getActivities } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('activitylog')
    .setDescription('View bot activity logs')
    .addStringOption(option =>
      option.setName('type')
        .setDescription('Type of activity to view')
        .addChoices(
          { name: 'All Activities', value: 'all' },
          { name: 'Moderation', value: 'moderation' },
          { name: 'Verification', value: 'verification' },
          { name: 'CFX Monitoring', value: 'cfxMonitoring' },
          { name: 'User Joins', value: 'userJoins' },
          { name: 'User Leaves', value: 'userLeaves' },
          { name: 'Commands', value: 'commands' },
          { name: 'Button Interactions', value: 'buttonInteractions' }
        )
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('limit')
        .setDescription('Number of activities to show (default: 10)')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    
    const type = interaction.options.getString('type') || 'all';
    const limit = interaction.options.getInteger('limit') || 10;
    
    try {
      let activities;
      
      if (type === 'all') {
        activities = await getActivities();
        // Flatten all activities into a single array
        let allActivities = [];
        for (const [activityType, activityList] of Object.entries(activities)) {
          allActivities = allActivities.concat(activityList.map(activity => ({
            ...activity,
            type: activityType
          })));
        }
        
        // Sort by timestamp (newest first)
        allActivities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // Limit results
        activities = allActivities.slice(0, limit);
      } else {
        activities = await getActivities(type, limit);
        // Sort by timestamp (newest first)
        activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      }
      
      if (activities.length === 0) {
        return await interaction.editReply({ 
          content: 'No activities found.' 
        });
      }
      
      let response = `**Activity Log${type !== 'all' ? ` (${type})` : ''}**\n\n`;
      
      for (const activity of activities) {
        const timestamp = new Date(activity.timestamp).toLocaleString();
        response += `**[${timestamp}]** `;
        
        switch (activity.type || type) {
          case 'moderation':
            response += `🛡️ ${activity.data.action} - ${activity.data.reason || 'No reason'}`;
            if (activity.data.userId) response += ` (User: ${activity.data.userId})`;
            break;
            
          case 'verification':
            response += `✅ ${activity.data.action} - ${activity.data.reason || 'No reason'}`;
            if (activity.data.userId) response += ` (User: ${activity.data.userId})`;
            break;
            
          case 'cfxMonitoring':
            response += `📡 ${activity.data.action} - Status: ${activity.data.currentStatus || activity.data.status || 'N/A'}`;
            break;
            
          case 'userJoins':
            response += `👋 User joined - User: ${activity.data.userId} (Age: ${Math.floor(activity.data.accountAge / (1000 * 60 * 60 * 24))} days)`;
            break;
            
          case 'userLeaves':
            response += `離開 User left - User: ${activity.data.userId}`;
            break;
            
          case 'commands':
            response += `⌨️ Command executed - /${activity.data.commandName} by ${activity.data.userId}`;
            break;
            
          case 'buttonInteractions':
            response += `🖱️ Button clicked - ${activity.data.customId} by ${activity.data.userId}`;
            break;
            
          case 'bot':
            response += `🤖 Bot ${activity.data.action} - ${activity.data.timestamp}`;
            break;
            
          default:
            response += `${activity.type} - ${JSON.stringify(activity.data)}`;
        }
        
        response += '\n';
      }
      
      await interaction.editReply({ 
        content: response 
      });
    } catch (error) {
      console.error('Error fetching activity logs:', error);
      await interaction.editReply({ 
        content: '❌ Failed to fetch activity logs.' 
      });
    }
  },
};