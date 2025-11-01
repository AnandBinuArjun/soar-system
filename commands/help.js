const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Browse all available bot commands with autocomplete suggestions')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Type to search for commands or select from autocomplete')
        .setRequired(false)
        .setAutocomplete(true)),
  async execute(interaction) {
    const commandName = interaction.options.getString('command');
    
    if (!commandName) {
      // Create multiple embeds to avoid the 25 field limit
      const embed1 = new EmbedBuilder()
        .setTitle('🤖 Advanced Discord Bot Commands')
        .setDescription('Browse all available commands. Type `/help <command>` or use autocomplete to get details.')
        .addFields(
          { name: '📬 DM Commands', value: '\u200B', inline: false },
          { name: '/dmall <message>', value: 'DM all server members (Admin only)', inline: false },
          { name: '/dm <user> <message>', value: 'DM a specific user (Admin only)', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '🛡️ Moderation Commands', value: '\u200B', inline: false },
          { name: '/warn <user> [reason]', value: 'Warn a user', inline: false },
          { name: '/mute <user> [duration] [reason]', value: 'Mute a user', inline: false },
          { name: '/kick <user> [reason]', value: 'Kick a user', inline: false },
          { name: '/ban <user> [duration] [reason]', value: 'Ban a user', inline: false },
          { name: '/unban <userid> [reason]', value: 'Unban a user', inline: false },
          { name: '/modlogs <user>', value: 'View moderation logs for a user', inline: false },
          { name: '/quickaction <warn/mute/kick> <user>', value: 'Quick moderation with confirmation', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '📈 Leveling Commands', value: '\u200B', inline: false },
          { name: '/rank [user]', value: 'View your current rank and XP', inline: false },
          { name: '/leaderboard', value: 'View the server XP leaderboard', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '💬 Auto-Response Commands', value: '\u200B', inline: false },
          { name: '/autoresponse add <trigger> <response>', value: 'Add a new auto-response', inline: false },
          { name: '/autoresponse remove <trigger>', value: 'Remove an auto-response', inline: false },
          { name: '/autoresponse list', value: 'List all auto-responses', inline: false },
          { name: '\u200B', value: '\u200B', inline: false }
        )
        .setColor(0x0099FF)
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });

      const embed2 = new EmbedBuilder()
        .setTitle('🤖 Advanced Discord Bot Commands (Continued)')
        .addFields(
          { name: '👋 Welcome Commands', value: '\u200B', inline: false },
          { name: '/welcome setup <enabled> <channel> <message>', value: 'Set up welcome messages', inline: false },
          { name: '/welcome goodbye <enabled> <channel> <message>', value: 'Set up goodbye messages', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '📝 Logging Commands', value: '\u200B', inline: false },
          { name: '/setlog <channel>', value: 'Set the log channel for the server', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '🎮 CFX.re Monitoring Commands', value: '\u200B', inline: false },
          { name: '/cfxmonitor setup <enabled> [channel]', value: 'Set up CFX.re status monitoring', inline: false },
          { name: '/cfxmonitor status', value: 'Check current CFX.re status', inline: false },
          { name: '/cfxmonitor settings', value: 'View current monitoring settings', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '🔒 Anti-Raid & Security Commands', value: '\u200B', inline: false },
          { name: '/lockdown enable [channel]', value: 'Lockdown a channel to prevent messages', inline: false },
          { name: '/lockdown disable [channel]', value: 'Unlock a channel', inline: false },
          { name: '/lockdown status [channel]', value: 'Check lockdown status', inline: false },
          { name: '/verification setup <enabled> <role> [method]', value: 'Set up member verification system', inline: false },
          { name: '/verification settings', value: 'View verification settings', inline: false }
        )
        .setColor(0x0099FF)
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });

      const embed3 = new EmbedBuilder()
        .setTitle('🤖 Advanced Discord Bot Commands (Continued)')
        .addFields(
          { name: '📊 Moderation Report Commands', value: '\u200B', inline: false },
          { name: '/modreport summary', value: 'Generate moderation report', inline: false },
          { name: '/modreport analytics', value: 'Generate detailed analytics', inline: false },
          { name: '/modreport filter [type] [user] [moderator]', value: 'Filter moderation cases', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '🎛️ Dashboard & Button Commands', value: '\u200B', inline: false },
          { name: '/dashboard', value: 'Open the bot dashboard with quick access buttons', inline: false },
          { name: '/buttons moderation <user>', value: 'Show moderation action buttons', inline: false },
          { name: '/buttons user <user>', value: 'Show user management buttons', inline: false },
          { name: '/buttons server', value: 'Show server management buttons', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '📋 Activity Log Commands', value: '\u200B', inline: false },
          { name: '/activitylog [type] [limit]', value: 'View bot activity logs', inline: false },
          { name: '\u200B', value: '\u200B', inline: false },
          
          { name: '⚙️ Configuration Commands', value: '\u200B', inline: false },
          { name: '/config view', value: 'View current bot configuration', inline: false },
          { name: '/config set <key> <value>', value: 'Set a configuration value', inline: false },
          { name: '/config reset', value: 'Reset configuration to default', inline: false }
        )
        .setColor(0x0099FF)
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });

      const embed4 = new EmbedBuilder()
        .setTitle('🤖 Advanced Discord Bot Commands (Continued)')
        .addFields(
          { name: '🔧 Settings Commands', value: '\u200B', inline: false },
          { name: '/settings view', value: 'View current bot settings (Admin only)', inline: false },
          { name: '/settings set <setting> <value>', value: 'Modify bot settings (Admin only)', inline: false },
          { name: '/stats', value: 'View bot statistics', inline: false },
          { name: '/help [command]', value: 'Display this help message or get help for a specific command', inline: false }
        )
        .setColor(0x0099FF)
        .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });

      await interaction.reply({ embeds: [embed1, embed2, embed3, embed4] });
    } else {
      // Show help for a specific command
      const command = interaction.client.commands.get(commandName);
      if (command) {
        const embed = new EmbedBuilder()
          .setTitle(`Command: /${commandName}`)
          .setDescription(command.data.description || 'No description available')
          .setColor(0x0099FF)
          .setFooter({ text: 'DEVELOPED BY RDLuttu#7358' });
        
        // Add options if they exist
        if (command.data.options && command.data.options.length > 0) {
          const options = command.data.options.map(option => {
            const required = option.required ? ' (required)' : '';
            return `**${option.name}** - ${option.description}${required}`;
          }).join('\n');
          
          embed.addFields({ name: 'Options', value: options });
        }
        
        await interaction.reply({ embeds: [embed] });
      } else {
        await interaction.reply({ 
          content: `Command \`${commandName}\` not found. Try typing \`/\` to see all available commands with autocomplete suggestions.`, 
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