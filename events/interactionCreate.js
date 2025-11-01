const { Events } = require('discord.js');
const { logActivity } = require('../utils/database');

module.exports = {
  name: Events.InteractionCreate,
  once: false,
  async execute(interaction, client) {
    // Handle slash command interactions
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);

      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
      }

      try {
        // Increment command execution counter
        if (client.database) {
          client.database.statistics.totalCommandsExecuted = (client.database.statistics.totalCommandsExecuted || 0) + 1;
        }
        
        // Log command execution
        await logActivity('commands', {
          action: 'executed',
          commandName: interaction.commandName,
          userId: interaction.user.id,
          guildId: interaction.guild ? interaction.guild.id : null,
          timestamp: new Date().toISOString()
        });
        
        await command.execute(interaction, client);
      } catch (error) {
        console.error(error);
        
        // Log command error
        await logActivity('commands', {
          action: 'error',
          commandName: interaction.commandName,
          userId: interaction.user.id,
          guildId: interaction.guild ? interaction.guild.id : null,
          error: error.message,
          timestamp: new Date().toISOString()
        });
        
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ content: 'There was an error while executing this command!', flags: 64 });
        } else {
          await interaction.reply({ content: 'There was an error while executing this command!', flags: 64 });
        }
      }
    }
    // Handle autocomplete interactions
    else if (interaction.isAutocomplete()) {
      const command = interaction.client.commands.get(interaction.commandName);

      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
      }

      try {
        // Check if the command has an autocomplete function
        if (command.autocomplete) {
          await command.autocomplete(interaction, client);
        }
      } catch (error) {
        console.error('Autocomplete error:', error);
      }
    }
    // Handle button interactions
    else if (interaction.isButton()) {
      // Log button interaction
      await logActivity('buttonInteractions', {
        action: 'clicked',
        customId: interaction.customId,
        userId: interaction.user.id,
        guildId: interaction.guild ? interaction.guild.id : null,
        timestamp: new Date().toISOString()
      });
      
      // Handle verification buttons
      if (interaction.customId.startsWith('verify_')) {
        const { handleVerification } = require('../utils/verification');
        return await handleVerification(interaction, client);
      }
      
      // Handle moderation buttons
      if (['warn_', 'mute_', 'kick_', 'ban_'].some(prefix => interaction.customId.startsWith(prefix))) {
        const { handleModerationButton } = require('../utils/buttons');
        return await handleModerationButton(interaction, client);
      }
      
      // Handle user management buttons
      if (['userinfo_', 'modlogs_', 'rank_'].some(prefix => interaction.customId.startsWith(prefix))) {
        const { handleUserManagementButton } = require('../utils/buttons');
        return await handleUserManagementButton(interaction, client);
      }
      
      // Handle server management buttons
      if (['serverinfo_', 'modreport_', 'settings_'].some(prefix => interaction.customId.startsWith(prefix))) {
        const { handleServerManagementButton } = require('../utils/buttons');
        return await handleServerManagementButton(interaction, client);
      }
      
      // Handle ticket system buttons
      if (interaction.customId.startsWith('ticket_')) {
        // These are handled in the ticketPanel event file
        return;
      }
      
      // Handle quick action confirmation buttons
      if (interaction.customId.startsWith('confirm_') || interaction.customId.startsWith('cancel_')) {
        const [action, type, userId, extra] = interaction.customId.split('_');
        
        if (action === 'cancel') {
          return await interaction.update({ 
            content: 'Action cancelled.', 
            components: [] 
          });
        }
        
        // Get user
        const user = await client.users.fetch(userId).catch(() => null);
        if (!user) {
          return await interaction.update({ 
            content: 'User not found.', 
            components: [] 
          });
        }
        
        // Perform the action
        switch (type) {
          case 'warn':
            // Here you would implement the actual warn logic
            await interaction.update({ 
              content: `✅ ${user.tag} has been warned.`, 
              components: [] 
            });
            break;
            
          case 'mute':
            const duration = extra || '10m';
            // Here you would implement the actual mute logic
            await interaction.update({ 
              content: `✅ ${user.tag} has been muted for ${duration}.`, 
              components: [] 
            });
            break;
            
          case 'kick':
            // Here you would implement the actual kick logic
            await interaction.update({ 
              content: `✅ ${user.tag} has been kicked.`, 
              components: [] 
            });
            break;
        }
      }
    }
    // Handle modal submissions
    else if (interaction.isModalSubmit()) {
      // Log modal submission
      await logActivity('modalSubmissions', {
        action: 'submitted',
        customId: interaction.customId,
        userId: interaction.user.id,
        guildId: interaction.guild ? interaction.guild.id : null,
        timestamp: new Date().toISOString()
      });
      
      // Handle ticket creation modal
      if (interaction.customId === 'ticket_create_modal') {
        const { ticketModal } = require('./ticketModal');
        return await ticketModal.execute(interaction, client);
      }
    }
  },
};