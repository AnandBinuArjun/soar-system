/**
 * Graph Correlation Engine
 * Visualizes attacks via graph relationships
 */

const { logEvent } = require('./logger');

/**
 * Create attack graph from security events
 * @param {Array} events - Array of security events
 * @returns {Object} - Graph representation of attacks
 */
function createAttackGraph(events) {
  const graph = {
    nodes: [],
    edges: [],
    metadata: {
      createdAt: new Date().toISOString(),
      eventCount: events.length
    }
  };
  
  // Create nodes and edges from events
  const nodesMap = new Map();
  const edgesMap = new Map();
  
  for (const event of events) {
    // Create source node (attacker)
    const sourceNodeId = `attacker:${event.sourceIP || 'unknown'}`;
    if (!nodesMap.has(sourceNodeId)) {
      nodesMap.set(sourceNodeId, {
        id: sourceNodeId,
        type: 'attacker',
        label: event.sourceIP || 'Unknown Attacker',
        properties: {
          ip: event.sourceIP,
          firstSeen: event.timestamp,
          lastSeen: event.timestamp
        }
      });
    } else {
      // Update last seen time
      const node = nodesMap.get(sourceNodeId);
      node.properties.lastSeen = event.timestamp;
    }
    
    // Create target node (victim/asset)
    const targetNodeId = `asset:${event.target || event.destination || 'unknown'}`;
    if (!nodesMap.has(targetNodeId)) {
      nodesMap.set(targetNodeId, {
        id: targetNodeId,
        type: 'asset',
        label: event.target || event.destination || 'Unknown Asset',
        properties: {
          firstSeen: event.timestamp,
          lastSeen: event.timestamp
        }
      });
    } else {
      // Update last seen time
      const node = nodesMap.get(targetNodeId);
      node.properties.lastSeen = event.timestamp;
    }
    
    // Create edge (attack relationship)
    const edgeId = `${sourceNodeId}->${targetNodeId}:${event.type}`;
    if (!edgesMap.has(edgeId)) {
      edgesMap.set(edgeId, {
        id: edgeId,
        source: sourceNodeId,
        target: targetNodeId,
        type: event.type,
        label: event.type,
        properties: {
          count: 1,
          firstSeen: event.timestamp,
          lastSeen: event.timestamp,
          severity: event.severity || 'medium'
        }
      });
    } else {
      // Update edge properties
      const edge = edgesMap.get(edgeId);
      edge.properties.count++;
      edge.properties.lastSeen = event.timestamp;
      
      // Update severity if this event is more severe
      const severityOrder = ['info', 'low', 'medium', 'high', 'critical'];
      const currentSeverityIndex = severityOrder.indexOf(edge.properties.severity);
      const eventSeverityIndex = severityOrder.indexOf(event.severity || 'medium');
      if (eventSeverityIndex > currentSeverityIndex) {
        edge.properties.severity = event.severity || 'medium';
      }
    }
  }
  
  // Convert maps to arrays
  graph.nodes = Array.from(nodesMap.values());
  graph.edges = Array.from(edgesMap.values());
  
  // Add metadata
  graph.metadata.nodeCount = graph.nodes.length;
  graph.metadata.edgeCount = graph.edges.length;
  
  return graph;
}

/**
 * Find attack paths in the graph
 * @param {Object} graph - Attack graph
 * @returns {Array} - Array of attack paths
 */
function findAttackPaths(graph) {
  const paths = [];
  
  // Find all attacker nodes
  const attackerNodes = graph.nodes.filter(node => node.type === 'attacker');
  
  // For each attacker, find all paths to assets
  for (const attackerNode of attackerNodes) {
    const attackerPaths = findPathsFromNode(graph, attackerNode);
    paths.push(...attackerPaths);
  }
  
  return paths;
}

/**
 * Find all paths from a specific node
 * @param {Object} graph - Attack graph
 * @param {Object} startNode - Starting node
 * @param {Array} visitedNodes - Already visited nodes (to prevent cycles)
 * @returns {Array} - Array of paths
 */
function findPathsFromNode(graph, startNode, visitedNodes = []) {
  const paths = [];
  
  // If we've already visited this node, skip to prevent cycles
  if (visitedNodes.includes(startNode.id)) {
    return paths;
  }
  
  // Add current node to visited nodes
  visitedNodes = [...visitedNodes, startNode.id];
  
  // Find all edges from this node
  const outgoingEdges = graph.edges.filter(edge => edge.source === startNode.id);
  
  // If no outgoing edges, this is a terminal node
  if (outgoingEdges.length === 0) {
    return [[startNode]];
  }
  
  // For each outgoing edge, find paths from the target node
  for (const edge of outgoingEdges) {
    const targetNode = graph.nodes.find(node => node.id === edge.target);
    if (targetNode) {
      const subPaths = findPathsFromNode(graph, targetNode, visitedNodes);
      for (const subPath of subPaths) {
        paths.push([startNode, edge, ...subPath]);
      }
    }
  }
  
  return paths;
}

/**
 * Identify attack clusters in the graph
 * @param {Object} graph - Attack graph
 * @returns {Array} - Array of attack clusters
 */
function identifyAttackClusters(graph) {
  const clusters = [];
  
  // Group nodes by IP address prefixes (e.g., 192.168.1.x)
  const ipGroups = {};
  
  for (const node of graph.nodes) {
    if (node.type === 'attacker' && node.properties.ip) {
      const ipPrefix = node.properties.ip.split('.').slice(0, 3).join('.');
      if (!ipGroups[ipPrefix]) {
        ipGroups[ipPrefix] = [];
      }
      ipGroups[ipPrefix].push(node);
    }
  }
  
  // Create clusters for IP groups with multiple attackers
  for (const [prefix, nodes] of Object.entries(ipGroups)) {
    if (nodes.length > 1) {
      clusters.push({
        id: `cluster:${prefix}`,
        type: 'ip_cluster',
        label: `Attacker Group (${prefix}.x)`,
        nodes: nodes.map(node => node.id),
        properties: {
          size: nodes.length,
          prefix: prefix
        }
      });
    }
  }
  
  // Group nodes by attack type
  const attackTypeGroups = {};
  
  for (const edge of graph.edges) {
    if (!attackTypeGroups[edge.type]) {
      attackTypeGroups[edge.type] = [];
    }
    attackTypeGroups[edge.type].push(edge);
  }
  
  // Create clusters for attack types with multiple instances
  for (const [attackType, edges] of Object.entries(attackTypeGroups)) {
    if (edges.length > 2) {
      clusters.push({
        id: `cluster:${attackType}`,
        type: 'attack_type_cluster',
        label: `Attack Type: ${attackType}`,
        nodes: [...new Set(edges.flatMap(edge => [edge.source, edge.target]))],
        properties: {
          size: edges.length,
          attackType: attackType
        }
      });
    }
  }
  
  return clusters;
}

/**
 * Calculate node centrality (importance) in the graph
 * @param {Object} graph - Attack graph
 * @returns {Object} - Centrality scores for each node
 */
function calculateNodeCentrality(graph) {
  const centrality = {};
  
  // Calculate degree centrality (number of connections)
  for (const node of graph.nodes) {
    const degree = graph.edges.filter(edge => 
      edge.source === node.id || edge.target === node.id
    ).length;
    
    centrality[node.id] = {
      degree: degree,
      normalizedDegree: degree / (graph.nodes.length - 1)
    };
  }
  
  return centrality;
}

/**
 * Find critical nodes in the graph
 * @param {Object} graph - Attack graph
 * @param {number} threshold - Centrality threshold for critical nodes
 * @returns {Array} - Array of critical nodes
 */
function findCriticalNodes(graph, threshold = 0.1) {
  const centrality = calculateNodeCentrality(graph);
  const criticalNodes = [];
  
  for (const [nodeId, scores] of Object.entries(centrality)) {
    if (scores.normalizedDegree > threshold) {
      const node = graph.nodes.find(n => n.id === nodeId);
      if (node) {
        criticalNodes.push({
          node: node,
          centrality: scores
        });
      }
    }
  }
  
  return criticalNodes;
}

/**
 * Generate graph statistics
 * @param {Object} graph - Attack graph
 * @returns {Object} - Graph statistics
 */
function getGraphStatistics(graph) {
  const stats = {
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    attackerCount: graph.nodes.filter(node => node.type === 'attacker').length,
    assetCount: graph.nodes.filter(node => node.type === 'asset').length,
    attackTypeCount: {},
    severityDistribution: {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0
    }
  };
  
  // Count attack types
  for (const edge of graph.edges) {
    if (!stats.attackTypeCount[edge.type]) {
      stats.attackTypeCount[edge.type] = 0;
    }
    stats.attackTypeCount[edge.type]++;
    
    // Count severity distribution
    stats.severityDistribution[edge.properties.severity]++;
  }
  
  // Calculate graph density
  const maxEdges = graph.nodes.length * (graph.nodes.length - 1);
  stats.density = maxEdges > 0 ? graph.edges.length / maxEdges : 0;
  
  return stats;
}

/**
 * Filter graph by time range
 * @param {Object} graph - Attack graph
 * @param {Date} startTime - Start time
 * @param {Date} endTime - End time
 * @returns {Object} - Filtered graph
 */
function filterGraphByTimeRange(graph, startTime, endTime) {
  // Filter edges by time range
  const filteredEdges = graph.edges.filter(edge => {
    const firstSeen = new Date(edge.properties.firstSeen);
    const lastSeen = new Date(edge.properties.lastSeen);
    return (firstSeen >= startTime && firstSeen <= endTime) ||
           (lastSeen >= startTime && lastSeen <= endTime) ||
           (firstSeen <= startTime && lastSeen >= endTime); // Overlapping
  });
  
  // Get nodes that are still connected in the filtered edges
  const connectedNodeIds = [...new Set([
    ...filteredEdges.map(edge => edge.source),
    ...filteredEdges.map(edge => edge.target)
  ])];
  
  // Filter nodes
  const filteredNodes = graph.nodes.filter(node => 
    connectedNodeIds.includes(node.id)
  );
  
  return {
    nodes: filteredNodes,
    edges: filteredEdges,
    metadata: {
      ...graph.metadata,
      filtered: true,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    }
  };
}

/**
 * Filter graph by severity
 * @param {Object} graph - Attack graph
 * @param {string} minSeverity - Minimum severity to include
 * @returns {Object} - Filtered graph
 */
function filterGraphBySeverity(graph, minSeverity) {
  const severityOrder = ['info', 'low', 'medium', 'high', 'critical'];
  const minSeverityIndex = severityOrder.indexOf(minSeverity);
  
  if (minSeverityIndex === -1) {
    return graph; // Invalid severity, return original graph
  }
  
  // Filter edges by severity
  const filteredEdges = graph.edges.filter(edge => {
    const edgeSeverityIndex = severityOrder.indexOf(edge.properties.severity);
    return edgeSeverityIndex >= minSeverityIndex;
  });
  
  // Get nodes that are still connected in the filtered edges
  const connectedNodeIds = [...new Set([
    ...filteredEdges.map(edge => edge.source),
    ...filteredEdges.map(edge => edge.target)
  ])];
  
  // Filter nodes
  const filteredNodes = graph.nodes.filter(node => 
    connectedNodeIds.includes(node.id)
  );
  
  return {
    nodes: filteredNodes,
    edges: filteredEdges,
    metadata: {
      ...graph.metadata,
      filtered: true,
      minSeverity: minSeverity
    }
  };
}

/**
 * Export graph in various formats
 * @param {Object} graph - Attack graph
 * @param {string} format - Export format (json, csv, graphml)
 * @returns {string} - Exported graph data
 */
function exportGraph(graph, format = 'json') {
  switch (format) {
    case 'json':
      return JSON.stringify(graph, null, 2);
      
    case 'csv':
      // Export nodes as CSV
      let csv = 'id,type,label,properties\n';
      for (const node of graph.nodes) {
        csv += `"${node.id}","${node.type}","${node.label}","${JSON.stringify(node.properties)}"\n`;
      }
      csv += '\n';
      csv += 'source,target,type,label,properties\n';
      for (const edge of graph.edges) {
        csv += `"${edge.source}","${edge.target}","${edge.type}","${edge.label}","${JSON.stringify(edge.properties)}"\n`;
      }
      return csv;
      
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}

module.exports = {
  createAttackGraph,
  findAttackPaths,
  identifyAttackClusters,
  calculateNodeCentrality,
  findCriticalNodes,
  getGraphStatistics,
  filterGraphByTimeRange,
  filterGraphBySeverity,
  exportGraph
};