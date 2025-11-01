const { REST, Routes } = require('discord.js');
const { clientId, guildId, token } = require('./config.json');
const fs = require('fs');
const path = require('path');

// Check if we have valid configuration
if (!token || token === 'YOUR_BOT_TOKEN_HERE') {
  console.error('Error: Please set your bot token in config.json');
  process.exit(1);
}

if (!clientId || clientId === 'YOUR_BOT_CLIENT_ID_HERE') {
  console.error('Error: Please set your bot client ID in config.json');
  process.exit(1);
}

const commands = [];
// Grab all the command files from the commands directory
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

// Grab the SlashCommandBuilder#toJSON() output of each command's data for deployment
for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if ('data' in command && 'execute' in command) {
    commands.push(command.data.toJSON());
  } else {
    console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
  }
}

// Construct and prepare an instance of the REST module
const rest = new REST().setToken(token);

// Deploy commands globally or to a specific guild
(async () => {
  try {
    console.log(`Started refreshing ${commands.length} application (/) commands.`);

    // If guildId is provided, register commands to that guild only (faster updates)
    // Otherwise, register commands globally (slower updates but available on all guilds)
    const data = guildId && guildId !== 'YOUR_TEST_GUILD_ID_HERE' ? 
      await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: commands },
      ) :
      await rest.put(
        Routes.applicationCommands(clientId),
        { body: commands },
      );

    console.log(`Successfully reloaded ${data.length} application (/) commands.`);
  } catch (error) {
    console.error('Error deploying commands:', error);
  }
})();