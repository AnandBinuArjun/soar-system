const { get, set } = require('./database');

/**
 * Check if a message matches any auto-responses
 * @param {Message} message - The message to check
 * @param {Client} client - The Discord client
 */
async function checkAutoResponses(message, client) {
  // Skip bot messages and DMs
  if (message.author.bot || !message.guild) return;
  
  // Get auto-responses for this guild
  const responsesKey = `guilds.${message.guild.id}.autoResponses`;
  const autoResponses = await get(responsesKey) || [];
  
  // Check each auto-response
  for (const response of autoResponses) {
    // Check if trigger matches (case insensitive)
    if (message.content.toLowerCase().includes(response.trigger.toLowerCase())) {
      // Send the response
      try {
        await message.channel.send(response.response);
      } catch (error) {
        console.error('Failed to send auto-response:', error);
      }
      break; // Only send one response per message
    }
  }
}

/**
 * Add a new auto-response
 * @param {string} guildId - The guild ID
 * @param {string} trigger - The trigger phrase
 * @param {string} response - The response message
 */
async function addAutoResponse(guildId, trigger, response) {
  const responsesKey = `guilds.${guildId}.autoResponses`;
  let autoResponses = await get(responsesKey) || [];
  
  // Add new response
  autoResponses.push({ trigger, response });
  
  // Save to database
  await set(responsesKey, autoResponses);
}

/**
 * Remove an auto-response
 * @param {string} guildId - The guild ID
 * @param {string} trigger - The trigger phrase to remove
 */
async function removeAutoResponse(guildId, trigger) {
  const responsesKey = `guilds.${guildId}.autoResponses`;
  let autoResponses = await get(responsesKey) || [];
  
  // Filter out the response with the matching trigger
  autoResponses = autoResponses.filter(response => response.trigger !== trigger);
  
  // Save to database
  await set(responsesKey, autoResponses);
}

/**
 * Get all auto-responses for a guild
 * @param {string} guildId - The guild ID
 * @returns {Promise<Array>} - Array of auto-responses
 */
async function getAutoResponses(guildId) {
  const responsesKey = `guilds.${guildId}.autoResponses`;
  return await get(responsesKey) || [];
}

module.exports = {
  checkAutoResponses,
  addAutoResponse,
  removeAutoResponse,
  getAutoResponses
};