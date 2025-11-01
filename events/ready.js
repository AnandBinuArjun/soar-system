const { Events, ActivityType } = require('discord.js');
const { push } = require('../utils/database');

// Bot status messages
const statuses = [
  { name: 'with DMs', type: ActivityType.Playing },
  { name: 'messages', type: ActivityType.Watching },
  { name: 'commands', type: ActivityType.Listening }
];

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`Ready! Logged in as ${client.user.tag}`);
    
    // Record uptime in database
    if (client.database) {
      await push('statistics.uptimeHistory', {
        timestamp: new Date().toISOString(),
        clientId: client.user.id
      });
    }
    
    // Rotate status every 10 seconds
    let index = 0;
    setInterval(() => {
      const status = statuses[index];
      client.user.setActivity(status.name, { type: status.type });
      index = (index + 1) % statuses.length;
    }, 10000);
  },
};