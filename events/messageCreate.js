const { Events } = require('discord.js');
const { get } = require('../utils/database');

module.exports = {
  name: Events.MessageCreate,
  async execute(message, client) {
    // Handle DM messages
    if (!message.guild && !message.author.bot) {
      // Auto-response for DMs
      if (message.content.toLowerCase() === 'hello' || message.content.toLowerCase() === 'hi') {
        await message.channel.send('Hello there! How can I assist you today?');
      } else if (message.content.toLowerCase() === 'help') {
        await message.channel.send('Available commands in DMs:\n- hello/hi: Get a greeting\n- help: Show this message');
      } else {
        // Check if forwarding DMs to owner is enabled
        const forwardDMs = client.database ?
          await get('settings.forwardDMsToOwner') :
          false; // Default to false if database not available
        
        if (forwardDMs) {
          // Forward DM to server owner
          const guild = message.client.guilds.cache.first();
          if (guild) {
            const owner = await guild.fetchOwner();
            await owner.send(`DM from ${message.author.tag}: ${message.content}`);
          }
        }
        
        await message.channel.send('I received your message! I\'m an advanced bot with DM capabilities. Type "help" for available commands.');
      }
    }
  },
};