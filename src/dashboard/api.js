/**
 * Dashboard API Module
 * Provides REST API for the SOAR dashboard
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const { logEvent } = require('../utils/logger');
const { verifyToken, hasPermission, hasRole, hasAnyRole, hasAllRoles, getUserDepartment } = require('../utils/auth');
const { createAttackGraph, findAttackPaths, identifyAttackClusters, getGraphStatistics } = require('../utils/graphCorrelationEngine');
const { generateIncidentReport, generateThreatIntelReport, exportReport } = require('../ai/reportGenerator');

// Create Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Set up view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../../web/views'));

// Serve static files
app.use(express.static(path.join(__dirname, '../../web/public')));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
});

// Authentication middleware
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }
  
  const token = authHeader.split(' ')[1]; // Bearer <token>
  
  const verification = verifyToken(token);
  if (!verification.valid) {
    return res.status(403).json({ error: 'Invalid token' });
  }
  
  req.user = verification.user;
  next();
}

// Authorization middleware
function authorizePermission(permission) {
  return (req, res, next) => {
    if (!hasPermission(req.user, permission)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// Role-based authorization middleware
function authorizeRole(role) {
  return (req, res, next) => {
    if (!hasRole(req.user, role)) {
      return res.status(403).json({ error: 'Insufficient role permissions' });
    }
    next();
  };
}

// Department-based authorization middleware
function authorizeDepartment(department) {
  return (req, res, next) => {
    if (getUserDepartment(req.user) !== department) {
      return res.status(403).json({ error: 'Insufficient department permissions' });
    }
    next();
  };
}

// Multi-role authorization middleware
function authorizeAnyRole(roles) {
  return (req, res, next) => {
    if (!hasAnyRole(req.user, roles)) {
      return res.status(403).json({ error: 'Insufficient role permissions' });
    }
    next();
  };
}

// Hierarchical authorization middleware
function authorizeMinRole(minRole) {
  const roleHierarchy = ['viewer', 'analyst', 'admin'];
  const minRoleIndex = roleHierarchy.indexOf(minRole);
  
  return (req, res, next) => {
    if (minRoleIndex === -1) {
      return res.status(500).json({ error: 'Invalid role hierarchy' });
    }
    
    const userRoleIndex = roleHierarchy.indexOf(req.user.role);
    if (userRoleIndex === -1 || userRoleIndex < minRoleIndex) {
      return res.status(403).json({ error: 'Insufficient role permissions' });
    }
    
    next();
  };
}

// Mock data for demonstration
let mockIncidents = [
  {
    id: 'INC-001',
    title: 'Phishing Email Detected',
    description: 'Multiple phishing emails detected from suspicious sender',
    severity: 'high',
    status: 'investigating',
    assignedTo: 'analyst1',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'INC-002',
    title: 'Malware Detected on Server',
    description: 'Malware detected on production server WEB-01',
    severity: 'critical',
    status: 'containment',
    assignedTo: 'admin1',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date().toISOString()
  }
];

let mockThreats = [
  {
    id: 'THREAT-001',
    indicator: '192.168.1.100',
    type: 'ip',
    threatLevel: 'high',
    source: 'AbuseIPDB',
    lastSeen: new Date().toISOString()
  },
  {
    id: 'THREAT-002',
    indicator: 'suspicious-domain.com',
    type: 'domain',
    threatLevel: 'medium',
    source: 'VirusTotal',
    lastSeen: new Date().toISOString()
  }
];

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get incidents
app.get('/api/incidents', authenticateJWT, authorizeMinRole('analyst'), (req, res) => {
  const { severity, status, limit = 50 } = req.query;
  
  let filteredIncidents = mockIncidents;
  
  // Apply filters
  if (severity) {
    filteredIncidents = filteredIncidents.filter(i => i.severity === severity);
  }
  
  if (status) {
    filteredIncidents = filteredIncidents.filter(i => i.status === status);
  }
  
  // Apply limit
  filteredIncidents = filteredIncidents.slice(0, parseInt(limit));
  
  res.json({
    incidents: filteredIncidents,
    count: filteredIncidents.length,
    total: mockIncidents.length
  });
});

// Get incident by ID
app.get('/api/incidents/:id', authenticateJWT, authorizePermission('read'), (req, res) => {
  const incident = mockIncidents.find(i => i.id === req.params.id);
  
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  
  res.json(incident);
});

// Create incident
app.post('/api/incidents', authenticateJWT, authorizeMinRole('analyst'), (req, res) => {
  const { title, description, severity, assignedTo } = req.body;
  
  // Validate required fields
  if (!title || !description || !severity) {
    return res.status(400).json({ error: 'Title, description, and severity are required' });
  }
  
  // Create new incident
  const newIncident = {
    id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
    title,
    description,
    severity,
    status: 'new',
    assignedTo: assignedTo || req.user.username,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  mockIncidents.push(newIncident);
  
  // Emit real-time update
  io.emit('incidentCreated', newIncident);
  
  res.status(201).json(newIncident);
});

// Update incident
app.put('/api/incidents/:id', authenticateJWT, authorizeMinRole('analyst'), (req, res) => {
  const incidentIndex = mockIncidents.findIndex(i => i.id === req.params.id);
  
  if (incidentIndex === -1) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  
  // Update incident
  const updatedIncident = {
    ...mockIncidents[incidentIndex],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  mockIncidents[incidentIndex] = updatedIncident;
  
  // Emit real-time update
  io.emit('incidentUpdated', updatedIncident);
  
  res.json(updatedIncident);
});

// Get threats
app.get('/api/threats', authenticateJWT, authorizeMinRole('analyst'), (req, res) => {
  const { type, threatLevel, limit = 50 } = req.query;
  
  let filteredThreats = mockThreats;
  
  // Apply filters
  if (type) {
    filteredThreats = filteredThreats.filter(t => t.type === type);
  }
  
  if (threatLevel) {
    filteredThreats = filteredThreats.filter(t => t.threatLevel === threatLevel);
  }
  
  // Apply limit
  filteredThreats = filteredThreats.slice(0, parseInt(limit));
  
  res.json({
    threats: filteredThreats,
    count: filteredThreats.length,
    total: mockThreats.length
  });
});

// Get threat by ID
app.get('/api/threats/:id', authenticateJWT, authorizePermission('read'), (req, res) => {
  const threat = mockThreats.find(t => t.id === req.params.id);
  
  if (!threat) {
    return res.status(404).json({ error: 'Threat not found' });
  }
  
  res.json(threat);
});

// Get system stats
app.get('/api/stats', authenticateJWT, authorizeMinRole('analyst'), (req, res) => {
  res.json({
    incidents: {
      total: mockIncidents.length,
      bySeverity: {
        critical: mockIncidents.filter(i => i.severity === 'critical').length,
        high: mockIncidents.filter(i => i.severity === 'high').length,
        medium: mockIncidents.filter(i => i.severity === 'medium').length,
        low: mockIncidents.filter(i => i.severity === 'low').length
      },
      byStatus: {
        new: mockIncidents.filter(i => i.status === 'new').length,
        investigating: mockIncidents.filter(i => i.status === 'investigating').length,
        containment: mockIncidents.filter(i => i.status === 'containment').length,
        eradication: mockIncidents.filter(i => i.status === 'eradication').length,
        recovery: mockIncidents.filter(i => i.status === 'recovery').length,
        closed: mockIncidents.filter(i => i.status === 'closed').length
      }
    },
    threats: {
      total: mockThreats.length,
      byType: {
        ip: mockThreats.filter(t => t.type === 'ip').length,
        domain: mockThreats.filter(t => t.type === 'domain').length,
        hash: mockThreats.filter(t => t.type === 'hash').length
      },
      byLevel: {
        critical: mockThreats.filter(t => t.threatLevel === 'critical').length,
        high: mockThreats.filter(t => t.threatLevel === 'high').length,
        medium: mockThreats.filter(t => t.threatLevel === 'medium').length,
        low: mockThreats.filter(t => t.threatLevel === 'low').length
      }
    },
    timestamp: new Date().toISOString()
  });
});

// Get attack graph
app.get('/api/graph/attack', authenticateJWT, authorizePermission('read'), (req, res) => {
  // In a real implementation, this would use actual security events
  // For now, we'll create a mock graph
  const mockEvents = [
    {
      id: 'event-001',
      type: 'brute_force',
      sourceIP: '192.168.1.100',
      target: 'server-01',
      severity: 'high',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'event-002',
      type: 'malware_detection',
      sourceIP: '192.168.1.100',
      target: 'workstation-05',
      severity: 'critical',
      timestamp: new Date(Date.now() - 1800000).toISOString()
    },
    {
      id: 'event-003',
      type: 'data_exfiltration',
      sourceIP: '192.168.1.100',
      target: 'database-server',
      severity: 'critical',
      timestamp: new Date().toISOString()
    }
  ];
  
  const graph = createAttackGraph(mockEvents);
  res.json(graph);
});

// Get attack paths
app.get('/api/graph/paths', authenticateJWT, authorizePermission('read'), (req, res) => {
  // In a real implementation, this would use actual security events
  // For now, we'll create a mock graph and find paths
  const mockEvents = [
    {
      id: 'event-001',
      type: 'brute_force',
      sourceIP: '192.168.1.100',
      target: 'server-01',
      severity: 'high',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'event-002',
      type: 'lateral_movement',
      sourceIP: '192.168.1.100',
      target: 'workstation-05',
      severity: 'medium',
      timestamp: new Date(Date.now() - 1800000).toISOString()
    }
  ];
  
  const graph = createAttackGraph(mockEvents);
  const paths = findAttackPaths(graph);
  res.json(paths);
});

// Get attack clusters
app.get('/api/graph/clusters', authenticateJWT, authorizePermission('read'), (req, res) => {
  // In a real implementation, this would use actual security events
  // For now, we'll create a mock graph and identify clusters
  const mockEvents = [
    {
      id: 'event-001',
      type: 'brute_force',
      sourceIP: '192.168.1.100',
      target: 'server-01',
      severity: 'high',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'event-002',
      type: 'brute_force',
      sourceIP: '192.168.1.101',
      target: 'server-02',
      severity: 'high',
      timestamp: new Date(Date.now() - 1800000).toISOString()
    }
  ];
  
  const graph = createAttackGraph(mockEvents);
  const clusters = identifyAttackClusters(graph);
  res.json(clusters);
});

// Get graph statistics
app.get('/api/graph/stats', authenticateJWT, authorizePermission('read'), (req, res) => {
  // In a real implementation, this would use actual security events
  // For now, we'll create a mock graph and get statistics
  const mockEvents = [
    {
      id: 'event-001',
      type: 'brute_force',
      sourceIP: '192.168.1.100',
      target: 'server-01',
      severity: 'high',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'event-002',
      type: 'malware_detection',
      sourceIP: '192.168.1.100',
      target: 'workstation-05',
      severity: 'critical',
      timestamp: new Date(Date.now() - 1800000).toISOString()
    }
  ];
  
  const graph = createAttackGraph(mockEvents);
  const stats = getGraphStatistics(graph);
  res.json(stats);
});

// Execute command
app.post('/api/commands/execute', authenticateJWT, authorizePermission('execute'), (req, res) => {
  const { command } = req.body;
  
  if (!command) {
    return res.status(400).json({ error: 'Command is required' });
  }
  
  // In a real implementation, this would execute the command
  // For now, we'll return a mock response
  const response = {
    command: command,
    status: 'executed',
    output: `Command "${command}" executed successfully`,
    timestamp: new Date().toISOString()
  };
  
  // Emit real-time update
  io.emit('commandExecuted', response);
  
  res.json(response);
});

// Generate incident report
app.post('/api/reports/incident/:incidentId', authenticateJWT, authorizePermission('read'), async (req, res) => {
  const { incidentId } = req.params;
  const { format } = req.body;
  
  try {
    // Find the incident
    const incident = mockIncidents.find(i => i.id === incidentId);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    // Generate report
    const report = await generateIncidentReport(incident, { format: format || 'pdf' });
    
    // Export report
    const exportedReport = await exportReport(report.report, report.format);
    
    res.json({
      success: true,
      reportId: `report-${incidentId}-${Date.now()}`,
      filename: exportedReport.filename,
      format: exportedReport.format
    });
  } catch (error) {
    res.status(500).json({ error: `Failed to generate report: ${error.message}` });
  }
});

// Generate threat intelligence report
app.post('/api/reports/threat-intel', authenticateJWT, authorizePermission('read'), async (req, res) => {
  const { format } = req.body;
  
  try {
    // Generate report
    const report = await generateThreatIntelReport(mockThreats, { format: format || 'pdf' });
    
    // Export report
    const exportedReport = await exportReport(report.report, report.format);
    
    res.json({
      success: true,
      reportId: `threat-intel-report-${Date.now()}`,
      filename: exportedReport.filename,
      format: exportedReport.format
    });
  } catch (error) {
    res.status(500).json({ error: `Failed to generate report: ${error.message}` });
  }
});

// Serve SOAR dashboard
app.get('/soar', authenticateJWT, authorizePermission('read'), (req, res) => {
  res.render('soar-dashboard', { user: req.user });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  logEvent('INFO', `Dashboard client connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    logEvent('INFO', `Dashboard client disconnected: ${socket.id}`);
  });
});

/**
 * Start the dashboard server
 * @param {Object} config - Dashboard configuration
 * @returns {Promise<Object>} - Server info
 */
function startDashboard(config) {
  return new Promise((resolve, reject) => {
    const port = config.port || 3001;
    const host = config.host || 'localhost';
    
    server.listen(port, host, () => {
      logEvent('INFO', `Dashboard API server running on http://${host}:${port}`);
      resolve({
        host: host,
        port: port,
        status: 'running'
      });
    }).on('error', (error) => {
      logEvent('ERROR', `Failed to start dashboard server: ${error.message}`);
      reject(error);
    });
  });
}

/**
 * Stop the dashboard server
 * @returns {Promise<void>}
 */
function stopDashboard() {
  return new Promise((resolve) => {
    server.close(() => {
      logEvent('INFO', 'Dashboard server stopped');
      resolve();
    });
  });
}

module.exports = {
  app,
  server,
  io,
  startDashboard,
  stopDashboard
};