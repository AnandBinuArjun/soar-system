/**
 * SOAR System Client
 * Provides real-time data fetching capabilities for the web dashboard
 */

class SOARClient {
  constructor(baseUrl = 'http://localhost:3001') {
    this.baseUrl = baseUrl;
    this.token = null;
  }
  
  /**
   * Set authentication token
   * @param {string} token - JWT token for authentication
   */
  setToken(token) {
    this.token = token;
  }
  
  /**
   * Make authenticated API request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Fetch options
   * @returns {Promise<Object>} - Response data
   */
  async apiRequest(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    const response = await fetch(url, {
      ...options,
      headers
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }
  
  /**
   * Get system health status
   * @returns {Promise<Object>} - Health status
   */
  async getHealth() {
    return this.apiRequest('/api/health');
  }
  
  /**
   * Get incidents
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} - Incidents data
   */
  async getIncidents(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/api/incidents${query ? `?${query}` : ''}`;
    return this.apiRequest(endpoint);
  }
  
  /**
   * Get threats
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} - Threats data
   */
  async getThreats(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/api/threats${query ? `?${query}` : ''}`;
    return this.apiRequest(endpoint);
  }
  
  /**
   * Get system statistics
   * @returns {Promise<Object>} - System statistics
   */
  async getStats() {
    return this.apiRequest('/api/stats');
  }
  
  /**
   * Get attack graph
   * @returns {Promise<Object>} - Attack graph data
   */
  async getAttackGraph() {
    return this.apiRequest('/api/graph/attack');
  }
  
  /**
   * Get attack paths
   * @returns {Promise<Object>} - Attack paths data
   */
  async getAttackPaths() {
    return this.apiRequest('/api/graph/paths');
  }
  
  /**
   * Get attack clusters
   * @returns {Promise<Object>} - Attack clusters data
   */
  async getAttackClusters() {
    return this.apiRequest('/api/graph/clusters');
  }
  
  /**
   * Get graph statistics
   * @returns {Promise<Object>} - Graph statistics
   */
  async getGraphStats() {
    return this.apiRequest('/api/graph/stats');
  }
  
  /**
   * Execute a command
   * @param {string} command - Command to execute
   * @returns {Promise<Object>} - Command execution result
   */
  async executeCommand(command) {
    return this.apiRequest('/api/commands/execute', {
      method: 'POST',
      body: JSON.stringify({ command })
    });
  }
  
  /**
   * Create a new incident
   * @param {Object} incidentData - Incident data
   * @returns {Promise<Object>} - Created incident
   */
  async createIncident(incidentData) {
    return this.apiRequest('/api/incidents', {
      method: 'POST',
      body: JSON.stringify(incidentData)
    });
  }
  
  /**
   * Update an incident
   * @param {string} incidentId - Incident ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} - Updated incident
   */
  async updateIncident(incidentId, updateData) {
    return this.apiRequest(`/api/incidents/${incidentId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData)
    });
  }
  
  /**
   * Generate incident report
   * @param {string} incidentId - Incident ID
   * @param {string} format - Report format (pdf, html, etc.)
   * @returns {Promise<Object>} - Report generation result
   */
  async generateIncidentReport(incidentId, format = 'pdf') {
    return this.apiRequest(`/api/reports/incident/${incidentId}`, {
      method: 'POST',
      body: JSON.stringify({ format })
    });
  }
  
  /**
   * Generate threat intelligence report
   * @param {string} format - Report format (pdf, html, etc.)
   * @returns {Promise<Object>} - Report generation result
   */
  async generateThreatIntelReport(format = 'pdf') {
    return this.apiRequest('/api/reports/threat-intel', {
      method: 'POST',
      body: JSON.stringify({ format })
    });
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SOARClient;
} else {
  window.SOARClient = SOARClient;
}