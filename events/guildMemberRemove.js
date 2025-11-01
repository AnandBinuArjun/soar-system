const { Events } = require('discord.js');
const { get } = require('../utils/database');
const { sendGoodbyeMessage } = require('../utils/welcome');

module.exports = {
  name: Events.GuildMemberRemove,
  async execute(member, client) {
    // Send goodbye message
    await sendGoodbyeMessage(member, client);
    
    // Get leave message from database or use default
    const leaveMessage = client.database ?
      await get('settings.leaveMessage') ||
      `Goodbye ${member.user.tag}! We'll miss you! 😢` :
      `Goodbye ${member.user.tag}! We'll miss you! 😢`;
    
    const leaveChannel = member.guild.systemChannel;
    if (leaveChannel) {
      leaveChannel.send(`${leaveMessage}`);
    }
  },
};