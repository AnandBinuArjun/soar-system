const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Get suggestions for available bot commands')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Start typing a command name to get suggestions')
        .setRequired(false)
        .setAutocomplete(true)),
  async execute(interaction, client) {
    const commandName = interaction.options.getString('command');
    
    if (!commandName) {
      // If no command specified, show help
      const { execute } = require('./help.js');
      return await execute(interaction, client);
    }
    
    // Try to find and execute the specified command
    const command = client.commands.get(commandName);
    if (command) {
      await interaction.reply({ 
        content: `Use \`/${commandName}\` to execute this command.`, 
        ephemeral: true 
      });
    } else {
      await interaction.reply({ 
        content: `Command \`${commandName}\` not found. Try typing \`/\` to see all available commands.`, 
        ephemeral: true 
      });
    }
  },
  async autocomplete(interaction, client) {
    const focusedValue = interaction.options.getFocused();
    const choices = [];
    
    // Get all command names
    const commandNames = Array.from(interaction.client.commands.keys());
    
    // Filter based on what the user is typing
    const filtered = focusedValue ? 
      commandNames.filter(choice => choice.startsWith(focusedValue.toLowerCase())) : 
      commandNames;
    
    // Limit to 25 suggestions (Discord limit)
    const limited = filtered.slice(0, 25);
    
    // Format choices with command descriptions
    for (const commandName of limited) {
      const command = interaction.client.commands.get(commandName);
      if (command && command.data) {
        choices.push({
          name: `/${commandName} - ${command.data.description || 'No description'}`,
          value: commandName
        });
      }
    }
    
    await interaction.respond(choices);
  },
};