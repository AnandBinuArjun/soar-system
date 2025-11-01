const express = require('express');
const session = require('express-session');
const path = require('path');

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'discord_bot_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/commands', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'commands.html'));
});

app.get('/moderation', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'moderation.html'));
});

app.get('/settings', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'settings.html'));
});

// API Routes for real-time data
app.get('/api/stats', async (req, res) => {
  try {
    // In a real implementation, this would fetch from the actual system
    // For now, we'll simulate with more realistic data
    const stats = {
      guilds: 15,
      users: 2150,
      commands: 48,
      uptime: Math.floor(process.uptime()),
      incidents: {
        bySeverity: {
          critical: Math.floor(Math.random() * 5),
          high: Math.floor(Math.random() * 10),
          medium: Math.floor(Math.random() * 20),
          low: Math.floor(Math.random() * 30)
        }
      },
      threats: {
        total: Math.floor(Math.random() * 20),
        byLevel: {
          critical: Math.floor(Math.random() * 3),
          high: Math.floor(Math.random() * 5),
          medium: Math.floor(Math.random() * 8),
          low: Math.floor(Math.random() * 10)
        }
      },
      timestamp: new Date().toISOString()
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.get('/api/activity', async (req, res) => {
  try {
    // Simulate recent activity data
    const activities = [
      {
        time: new Date(Date.now() - 300000).toISOString(),
        event: 'Threat Detection',
        details: 'Phishing email analyzed',
        status: 'Blocked'
      },
      {
        time: new Date(Date.now() - 600000).toISOString(),
        event: 'User Login',
        details: 'User admin logged in',
        status: 'Success'
      },
      {
        time: new Date(Date.now() - 900000).toISOString(),
        event: 'Command Executed',
        details: '/ban command used',
        status: 'Moderation'
      },
      {
        time: new Date(Date.now() - 1200000).toISOString(),
        event: 'System Update',
        details: 'Threat database updated',
        status: 'Completed'
      }
    ];
    
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

app.get('/api/system-status', async (req, res) => {
  try {
    // Simulate system status data
    const status = {
      threatDetection: {
        ruleBased: 'Active',
        anomaly: 'Active',
        malware: 'Active',
        ueba: 'Active'
      },
      defenseSystems: {
        phishing: 'Active',
        emailAnalysis: 'Active',
        urlReputation: 'Active',
        nlpThreat: 'Active'
      },
      automation: {
        playbookExecution: 'Active',
        firewallIntegration: 'Active',
        userManagement: 'Active',
        notifications: 'Active'
      },
      ai: {
        nlp: 'Active',
        incidentSummarization: 'Active',
        playbookGeneration: 'Active',
        reporting: 'Active'
      }
    };
    
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch system status' });
  }
});

// Function to start server with port fallback
function startServer() {
  const port = process.env.WEB_PORT || 3000;
  
  app.listen(port, () => {
    console.log(`Web dashboard running at http://localhost:${port}`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying next port...`);
      const nextPort = parseInt(port) + 1;
      process.env.WEB_PORT = nextPort;
      startServer();
    } else {
      console.error('Web server error:', err);
    }
  });
}

// Start server
startServer();

// Export app for use in other files
module.exports = app;