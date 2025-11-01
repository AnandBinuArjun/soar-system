module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // Handle ticket modal submissions
    if (!interaction.isModalSubmit()) return;
    
    if (interaction.customId === 'ticket_create_modal') {
      // Get the ticket system
      const { createTicket } = require('../utils/ticketSystem');
      
      // Get modal inputs
      const topic = interaction.fields.getTextInputValue('ticket_topic');
      const description = interaction.fields.getTextInputValue('ticket_description');
      
      try {
        // Create the ticket
        await createTicket(interaction, topic, description, client);
        
        // Confirm ticket creation
        await interaction.reply({ 
          content: '✅ Your ticket has been created successfully!', 
          flags: 64 
        });
      } catch (error) {
        console.error('Error creating ticket:', error);
        await interaction.reply({ 
          content: '❌ There was an error creating your ticket. Please try again later.', 
          flags: 64 
        });
      }
    }
  },
};