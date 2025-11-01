/**
 * Threat Feed Simulator
 * Simulates threat intelligence feeds for testing purposes
 */

const express = require('express');
const app = express();
const port = 8080;

// Middleware
app.use(express.json());

// Mock threat intelligence data
const mockThreatData = {
  virustotal: [
    {
      indicator: "malicious-domain.com",
      type: "domain",
      threatLevel: "high",
      lastSeen: new Date().toISOString(),
      sources: ["VirusTotal"]
    },
    {
      indicator: "192.168.1.100",
      type: "ip",
      threatLevel: "medium",
      lastSeen: new Date().toISOString(),
      sources: ["VirusTotal"]
    }
  ],
  abuseipdb: [
    {
      indicator: "10.0.0.50",
      type: "ip",
      threatLevel: "high",
      reports: 15,
      lastReported: new Date().toISOString(),
      sources: ["AbuseIPDB"]
    }
  ],
  otx: [
    {
      indicator: "suspicious-hash.exe",
      type: "hash",
      threatLevel: "critical",
      pulse: "MalwareCampaign2025",
      sources: ["OTX"]
    }
  ]
};

// API endpoints
app.get('/api/threats/virustotal', (req, res) => {
  res.json(mockThreatData.virustotal);
});

app.get('/api/threats/abuseipdb', (req, res) => {
  res.json(mockThreatData.abuseipdb);
});

app.get('/api/threats/otx', (req, res) => {
  res.json(mockThreatData.otx);
});

app.get('/api/threats/all', (req, res) => {
  res.json({
    virustotal: mockThreatData.virustotal,
    abuseipdb: mockThreatData.abuseipdb,
    otx: mockThreatData.otx
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start the server
app.listen(port, () => {
  console.log(`📡 Threat Feed Simulator running on http://localhost:${port}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   GET  http://localhost:${port}/api/threats/virustotal`);
  console.log(`   GET  http://localhost:${port}/api/threats/abuseipdb`);
  console.log(`   GET  http://localhost:${port}/api/threats/otx`);
  console.log(`   GET  http://localhost:${port}/api/threats/all`);
  console.log(`   GET  http://localhost:${port}/api/health`);
  console.log(`\n🚪 Press Ctrl+C to stop the simulator`);
});

module.exports = app;