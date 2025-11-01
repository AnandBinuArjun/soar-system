/**
 * Ticket system utilities
 */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getSetting, setSetting } = require('./database');

/**
 * Create a new ticket
 * @param {Interaction} interaction - The interaction that triggered the ticket creation
 * @param {string} topic - The ticket topic
 * @param {string} description - The ticket description
 * @param {Client} client - The Discord client
 * @returns {Promise<TextChannel>} - The created ticket channel
 */
async function createTicket(interaction, topic, description, client) {
  // Get ticket system settings
  const ticketSettings = client.config.ticketSystem || {};
  
  // Get ticket category
  const categoryId = ticketSettings.category;
  const category = categoryId ? interaction.guild.channels.cache.get(categoryId) : null;
  
  // Create ticket channel
  const ticketChannel = await interaction.guild.channels.create({
    name: `ticket-${interaction.user.username}`,
    type: 0, // GuildText
    parent: category,
    topic: `Ticket for ${interaction.user.tag} | Topic: ${topic}`,
    permissionOverwrites: [
      {
        id: interaction.guild.roles.everyone,
        deny: ['ViewChannel']
      },
      {
        id: interaction.user.id,
        allow: ['ViewChannel', 'SendMessages', 'AttachFiles', 'EmbedLinks']
      },
      {
        id: client.user.id,
        allow: ['ViewChannel', 'SendMessages', 'ManageChannels']
      }
    ]
  });
  
  // Create ticket embed
  const embed = new EmbedBuilder()
    .setTitle(`🎫 Ticket: ${topic}`)
    .setDescription(description)
    .addFields(
      { name: 'Created By', value: interaction.user.tag, inline: true },
      { name: 'User ID', value: interaction.user.id, inline: true },
      { name: 'Created At', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
    )
    .setColor(0x0099FF)
    .setTimestamp();
  
  // Create control buttons
  const row = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_close')
        .setLabel('Close Ticket')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('ticket_claim')
        .setLabel('Claim Ticket')
        .setStyle(ButtonStyle.Success)
    );
  
  // Send ticket message
  await ticketChannel.send({
    content: `${interaction.user}`,
    embeds: [embed],
    components: [row]
  });
  
  // Save ticket to database
  const tickets = await getSetting('tickets', []);
  tickets.push({
    id: ticketChannel.id,
    userId: interaction.user.id,
    topic,
    description,
    createdAt: new Date().toISOString(),
    status: 'open',
    claimedBy: null
  });
  await setSetting('tickets', tickets);
  
  return ticketChannel;
}

/**
 * Close a ticket
 * @param {Interaction} interaction - The interaction that triggered the close
 * @param {Client} client - The Discord client
 * @returns {Promise<boolean>} - Whether the ticket was closed successfully
 */
async function closeTicket(interaction, client) {
  try {
    // Update ticket status in database
    const tickets = await getSetting('tickets', []);
    const ticketIndex = tickets.findIndex(t => t.id === interaction.channel.id);
    
    if (ticketIndex !== -1) {
      tickets[ticketIndex].status = 'closed';
      tickets[ticketIndex].closedAt = new Date().toISOString();
      tickets[ticketIndex].closedBy = interaction.user.id;
      await setSetting('tickets', tickets);
    }
    
    // Send closing message
    const embed = new EmbedBuilder()
      .setTitle('Ticket Closed')
      .setDescription('This ticket has been closed.')
      .addFields(
        { name: 'Closed By', value: interaction.user.tag, inline: true },
        { name: 'Closed At', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
      )
      .setColor(0xFF0000)
      .setTimestamp();
    
    await interaction.channel.send({ embeds: [embed] });
    
    // Delete channel after a delay
    setTimeout(async () => {
      try {
        await interaction.channel.delete();
      } catch (error) {
        console.error('Failed to delete ticket channel:', error);
      }
    }, 5000); // 5 seconds delay
    
    return true;
  } catch (error) {
    console.error('Failed to close ticket:', error);
    return false;
  }
}

/**
 * Claim a ticket
 * @param {Interaction} interaction - The interaction that triggered the claim
 * @param {Client} client - The Discord client
 * @returns {Promise<boolean>} - Whether the ticket was claimed successfully
 */
async function claimTicket(interaction, client) {
  try {
    // Update ticket in database
    const tickets = await getSetting('tickets', []);
    const ticketIndex = tickets.findIndex(t => t.id === interaction.channel.id);
    
    if (ticketIndex !== -1) {
      tickets[ticketIndex].claimedBy = interaction.user.id;
      await setSetting('tickets', tickets);
    }
    
    // Update channel permissions
    await interaction.channel.permissionOverwrites.edit(interaction.user.id, {
      ViewChannel: true,
      SendMessages: true,
      AttachFiles: true,
      EmbedLinks: true
    });
    
    // Send claim message
    const embed = new EmbedBuilder()
      .setTitle('Ticket Claimed')
      .setDescription(`${interaction.user.tag} has claimed this ticket.`)
      .setColor(0x00FF00)
      .setTimestamp();
    
    await interaction.channel.send({ embeds: [embed] });
    
    return true;
  } catch (error) {
    console.error('Failed to claim ticket:', error);
    return false;
  }
}

/**
 * Get user's tickets
 * @param {string} userId - The ID of the user
 * @returns {Promise<Array>} - The user's tickets
 */
async function getUserTickets(userId) {
  try {
    const tickets = await getSetting('tickets', []);
    return tickets.filter(ticket => ticket.userId === userId);
  } catch (error) {
    console.error('Failed to get user tickets:', error);
    return [];
  }
}

/**
 * Get all tickets with a specific status
 * @param {string} status - The ticket status to filter by
 * @returns {Promise<Array>} - Tickets with the specified status
 */
async function getTicketsByStatus(status) {
  try {
    const tickets = await getSetting('tickets', []);
    return tickets.filter(ticket => ticket.status === status);
  } catch (error) {
    console.error('Failed to get tickets by status:', error);
    return [];
  }
}

module.exports = {
  createTicket,
  closeTicket,
  claimTicket,
  getUserTickets,
  getTicketsByStatus
};