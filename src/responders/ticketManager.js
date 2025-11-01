/**
 * Ticket Manager Module
 * Manages incident tickets and tracking
 */

const axios = require('axios');
const { logEvent } = require('../utils/logger');

/**
 * Create incident ticket
 * @param {Object} incident - Incident details
 * @param {Object} config - Ticketing system configuration
 * @returns {Promise<Object>} - Ticket creation result
 */
async function createIncidentTicket(incident, config) {
  try {
    logEvent('INFO', `Creating incident ticket: ${incident.title}`);
    
    // Validate configuration
    if (!config || !config.apiUrl) {
      throw new Error('Ticketing system configuration not complete');
    }
    
    // Prepare ticket data
    const ticketData = {
      title: incident.title,
      description: incident.description,
      priority: mapSeverityToPriority(incident.severity),
      category: incident.category || 'Security',
      tags: ['soar', 'automated', ...(incident.tags || [])],
      assignee: config.defaultAssignee || 'security-team',
      reporter: 'SOAR System',
      customFields: {
        incidentId: incident.id,
        threatType: incident.threatType,
        detectionSource: incident.source
      }
    };
    
    // In a real implementation, this would call the ticketing system API
    // For now, we'll simulate the action
    const result = await simulateTicketAPI('create', ticketData);
    
    logEvent('INFO', `Incident ticket created successfully: ${result.ticketId}`);
    
    return {
      ticketId: result.ticketId,
      status: 'created',
      url: result.url,
      timestamp: new Date().toISOString(),
      result: result
    };
  } catch (error) {
    logEvent('ERROR', `Failed to create incident ticket: ${error.message}`);
    throw error;
  }
}

/**
 * Update incident ticket
 * @param {string} ticketId - Ticket ID to update
 * @param {Object} updates - Update data
 * @param {Object} config - Ticketing system configuration
 * @returns {Promise<Object>} - Ticket update result
 */
async function updateIncidentTicket(ticketId, updates, config) {
  try {
    logEvent('INFO', `Updating incident ticket: ${ticketId}`);
    
    // Validate configuration
    if (!config || !config.apiUrl) {
      throw new Error('Ticketing system configuration not complete');
    }
    
    // Prepare update data
    const updateData = {
      ticketId: ticketId,
      ...updates
    };
    
    // In a real implementation, this would call the ticketing system API
    // For now, we'll simulate the action
    const result = await simulateTicketAPI('update', updateData);
    
    logEvent('INFO', `Incident ticket updated successfully: ${ticketId}`);
    
    return {
      ticketId: ticketId,
      status: 'updated',
      timestamp: new Date().toISOString(),
      result: result
    };
  } catch (error) {
    logEvent('ERROR', `Failed to update incident ticket ${ticketId}: ${error.message}`);
    throw error;
  }
}

/**
 * Close incident ticket
 * @param {string} ticketId - Ticket ID to close
 * @param {Object} resolution - Resolution details
 * @param {Object} config - Ticketing system configuration
 * @returns {Promise<Object>} - Ticket close result
 */
async function closeIncidentTicket(ticketId, resolution, config) {
  try {
    logEvent('INFO', `Closing incident ticket: ${ticketId}`);
    
    // Validate configuration
    if (!config || !config.apiUrl) {
      throw new Error('Ticketing system configuration not complete');
    }
    
    // Prepare close data
    const closeData = {
      ticketId: ticketId,
      status: 'closed',
      resolution: resolution,
      closedAt: new Date().toISOString()
    };
    
    // In a real implementation, this would call the ticketing system API
    // For now, we'll simulate the action
    const result = await simulateTicketAPI('close', closeData);
    
    logEvent('INFO', `Incident ticket closed successfully: ${ticketId}`);
    
    return {
      ticketId: ticketId,
      status: 'closed',
      timestamp: new Date().toISOString(),
      result: result
    };
  } catch (error) {
    logEvent('ERROR', `Failed to close incident ticket ${ticketId}: ${error.message}`);
    throw error;
  }
}

/**
 * Get ticket details
 * @param {string} ticketId - Ticket ID to retrieve
 * @param {Object} config - Ticketing system configuration
 * @returns {Promise<Object>} - Ticket details
 */
async function getTicketDetails(ticketId, config) {
  try {
    logEvent('INFO', `Retrieving ticket details: ${ticketId}`);
    
    // Validate configuration
    if (!config || !config.apiUrl) {
      throw new Error('Ticketing system configuration not complete');
    }
    
    // In a real implementation, this would call the ticketing system API
    // For now, we'll simulate the action
    const result = await simulateTicketAPI('get', { ticketId });
    
    return {
      ticketId: ticketId,
      details: result,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logEvent('ERROR', `Failed to retrieve ticket details ${ticketId}: ${error.message}`);
    throw error;
  }
}

/**
 * Search tickets
 * @param {Object} criteria - Search criteria
 * @param {Object} config - Ticketing system configuration
 * @returns {Promise<Array>} - Matching tickets
 */
async function searchTickets(criteria, config) {
  try {
    logEvent('INFO', `Searching tickets with criteria: ${JSON.stringify(criteria)}`);
    
    // Validate configuration
    if (!config || !config.apiUrl) {
      throw new Error('Ticketing system configuration not complete');
    }
    
    // Prepare search data
    const searchData = {
      ...criteria
    };
    
    // In a real implementation, this would call the ticketing system API
    // For now, we'll simulate the action
    const result = await simulateTicketAPI('search', searchData);
    
    return {
      tickets: result.tickets,
      count: result.count,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logEvent('ERROR', `Failed to search tickets: ${error.message}`);
    throw error;
  }
}

/**
 * Map severity to priority
 * @param {string} severity - Incident severity
 * @returns {string} - Priority level
 */
function mapSeverityToPriority(severity) {
  switch (severity) {
    case 'critical':
      return 'Critical';
    case 'high':
      return 'High';
    case 'medium':
      return 'Medium';
    case 'low':
      return 'Low';
    default:
      return 'Medium';
  }
}

/**
 * Simulate ticketing system API call
 * @param {string} action - Action to perform
 * @param {Object} params - Action parameters
 * @returns {Promise<Object>} - API response
 */
async function simulateTicketAPI(action, params) {
  // In a real implementation, this would make actual API calls
  // For now, we'll return mock responses
  
  switch (action) {
    case 'create':
      return {
        success: true,
        ticketId: `INC-${Math.floor(Math.random() * 10000)}`,
        url: `https://tickets.example.com/view/INC-${Math.floor(Math.random() * 10000)}`,
        message: 'Ticket created successfully'
      };
      
    case 'update':
      return {
        success: true,
        message: `Ticket ${params.ticketId} updated successfully`
      };
      
    case 'close':
      return {
        success: true,
        message: `Ticket ${params.ticketId} closed successfully`
      };
      
    case 'get':
      return {
        success: true,
        ticketId: params.ticketId,
        title: 'Security Incident Response',
        description: 'Automated response to detected security threat',
        status: 'In Progress',
        priority: 'High',
        assignee: 'Security Team',
        createdAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
        updatedAt: new Date().toISOString()
      };
      
    case 'search':
      return {
        success: true,
        tickets: [
          {
            ticketId: 'INC-1234',
            title: 'Phishing Email Detected',
            status: 'In Progress',
            priority: 'High',
            createdAt: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
          },
          {
            ticketId: 'INC-1235',
            title: 'Malware Detected on Server',
            status: 'Open',
            priority: 'Critical',
            createdAt: new Date(Date.now() - 1800000).toISOString() // 30 minutes ago
          }
        ],
        count: 2
      };
      
    default:
      return {
        success: false,
        message: `Unknown action: ${action}`
      };
  }
}

module.exports = {
  createIncidentTicket,
  updateIncidentTicket,
  closeIncidentTicket,
  getTicketDetails,
  searchTickets,
  mapSeverityToPriority
};