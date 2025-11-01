const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autocomplete')
    .setDescription('Get suggestions for all available bot commands')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Start typing to see command suggestions')
        .setRequired(false)
        .setAutocomplete(true)),
  async execute(interaction) {
    // When executed without a specific command, show help
    const commandName = interaction.options.getString('command');
    
    if (!commandName) {
      const { execute } = require('./help.js');
      return await execute(interaction);
    }
    
    // If a command is specified, show help for that command
    const command = interaction.client.commands.get(commandName);
    if (command) {
      const { execute } = require('./help.js');
      // Create a mock interaction with the specific command
      const mockInteraction = {
        ...interaction,
        options: {
          getString: (name) => {
            if (name === 'command') return commandName;
            return null;
          }
        }
      };
      return await execute(mockInteraction);
    } else {
      await interaction.reply({ 
        content: `Command \`${commandName}\` not found. Type \`/\` to see all available commands.`, 
        ephemeral: true 
      });
    }
  },
  async autocomplete(interaction) {
    const focusedValue = interaction.options.getFocused();
    const choices = [];
    
    // Get all command names from the client
    const commandNames = Array.from(interaction.client.commands.keys());
    
    // Filter based on what the user is typing
    const filtered = focusedValue ? 
      commandNames.filter(choice => choice.toLowerCase().includes(focusedValue.toLowerCase())) : 
      commandNames;
    
    // Limit to 25 suggestions (Discord limit)
    const limited = filtered.slice(0, 25);
    
    // Format choices with command descriptions
    for (const commandName of limited) {
      const command = interaction.client.commands.get(commandName);
      if (command && command.data) {
        // Truncate description to fit within Discord's 100 character limit
        let description = command.data.description || 'No description available';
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