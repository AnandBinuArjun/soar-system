module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // Handle ticket panel button interactions
    if (!interaction.isButton()) return;
    
    if (interaction.customId === 'ticket_create') {
      // Create modal for ticket creation
      const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
      
      const modal = new ModalBuilder()
        .setCustomId('ticket_create_modal')
        .setTitle('Create a Ticket');
      
      // Add topic input
      const topicInput = new TextInputBuilder()
        .setCustomId('ticket_topic')
        .setLabel('Ticket Topic')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('Briefly describe the reason for this ticket');
      
      // Add description input
      const descriptionInput = new TextInputBuilder()
        .setCustomId('ticket_description')
        .setLabel('Detailed Description')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true)
        .setPlaceholder('Provide more details about your issue or request');
      
      // Add inputs to modal
      modal.addComponents(
        new ActionRowBuilder().addComponents(topicInput),
        new ActionRowBuilder().addComponents(descriptionInput)
      );
      
      // Show modal
      await interaction.showModal(modal);
    }
  },
};