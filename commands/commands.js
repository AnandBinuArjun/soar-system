const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('commands')
    .setDescription('Browse all available bot commands')
    .addStringOption(option =>
      option.setName('search')
        .setDescription('Search for a specific command')
        .setRequired(false)
        .setAutocomplete(true)),
  async execute(interaction) {
    const searchTerm = interaction.options.getString('search');
    
    if (!searchTerm) {
      // Show all commands if no search term
      await showAllCommands(interaction);
    } else {
      // Show specific command info
      const command = interaction.client.commands.get(searchTerm);
      if (command) {
        await showCommandInfo(interaction, command, searchTerm);
      } else {
        await interaction.reply({ 
          content: `Command \`${searchTerm}\` not found.`, 
          ephemeral: true 
        });
      }
    }
  },
  async autocomplete(interaction) {
    const focusedValue = interaction.options.getFocused();
    const choices = [];
    
    // Get all command names
    const commandNames = Array.from(interaction.client.commands.keys());
    
    // Filter based on what the user is typing
    const filtered = focusedValue ? 
      commandNames.filter(choice => choice.includes(focusedValue.toLowerCase())) : 
      commandNames;
    
    // Limit to 25 suggestions (Discord limit)
    const limited = filtered.slice(0, 25);
    
    // Format choices with command descriptions
    for (const commandName of limited) {
      const command = interaction.client.commands.get(commandName);
      if (command && command.data) {
        // Truncate description if too long for Discord's 100 character limit
        let description = command.data.description || 'No description';
        if (description.length > 70) {
          description = description.substring(0, 67) + '...';
        }
        
        choices.push({
          name: `/${commandName} - ${description}`,
          value: commandName
        });
      }
    }
    
    await interaction.respond(choices);
  },
};

// Helper function to show all commands
async function showAllCommands(interaction) {
  const embed = new EmbedBuilder()
    .setTitle('Available Bot Commands')
    .setDescription('Type `/commands <command>` to get more information about a specific command.')
    .setColor(0x0099FF)
    .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
  
  // Get all commands and group them by category
  const commands = Array.from(interaction.client.commands.values());
  const commandList = commands.map(cmd => `• \`/${cmd.data.name}\` - ${cmd.data.description || 'No description'}`).join('\n');
  
  // Split into multiple fields if too long
  if (commandList.length > 1024) {
    const lines = commandList.split('\n');
    let currentField = '';
    let fieldCount = 1;
    
    for (const line of lines) {
      if ((currentField + '\n' + line).length > 1000) {
        embed.addFields({ name: `Commands (Part ${fieldCount})`, value: currentField });
        currentField = line;
        fieldCount++;
      } else {
        currentField += (currentField ? '\n' : '') + line;
      }
    }
    
    if (currentField) {
      embed.addFields({ name: `Commands (Part ${fieldCount})`, value: currentField });
    }
  } else {
    embed.addFields({ name: 'All Commands', value: commandList || 'No commands available' });
  }
  
  await interaction.reply({ embeds: [embed] });
}

// Helper function to show specific command info
async function showCommandInfo(interaction, command, commandName) {
  const embed = new EmbedBuilder()
    .setTitle(`Command: /${commandName}`)
    .setDescription(command.data.description || 'No description available')
    .setColor(0x0099FF)
    .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
  
  // Add options if they exist
  if (command.data.options && command.data.options.length > 0) {
    const options = command.data.options.map(option => {
      const required = option.required ? ' (required)' : '';
      return `• **${option.name}** - ${option.description}${required}`;
    }).join('\n');
    
    embed.addFields({ name: 'Options', value: options });
  }
  
  await interaction.reply({ embeds: [embed] });
}