const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slash')
    .setDescription('Quick access to all bot commands with autocomplete')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Start typing to see all available commands')
        .setRequired(false)
        .setAutocomplete(true)),
  async execute(interaction) {
    // When executed, show a message directing users to use autocomplete
    const embed = new EmbedBuilder()
      .setTitle('🤖 Command Browser')
      .setDescription('To browse all available commands:')
      .addFields(
        { name: 'Method 1 (Recommended)', value: 'Type `/` in the chat and start typing to see autocomplete suggestions' },
        { name: 'Method 2', value: 'Use `/help` to see a complete list of commands' },
        { name: 'Method 3', value: 'Continue typing after `/slash ` to see autocomplete suggestions here' }
      )
      .setColor(0x0099FF)
      .setFooter({ text: '💡 Tip: The fastest way is to just type "/" and start exploring!' });
    
    await interaction.reply({ embeds: [embed] });
  },
  async autocomplete(interaction) {
    const focusedValue = interaction.options.getFocused();
    const choices = [];
    
    // Get all command names
    const commandNames = Array.from(interaction.client.commands.keys());
    
    // Filter based on what the user is typing
    const filtered = focusedValue ? 
      commandNames.filter(choice => choice.toLowerCase().includes(focusedValue.toLowerCase())) : 
      commandNames;
    
    // Sort alphabetically and limit to 25 suggestions (Discord limit)
    const limited = filtered.sort().slice(0, 25);
    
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