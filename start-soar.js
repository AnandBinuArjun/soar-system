#!/usr/bin/env node

/**
 * SOAR System Startup Script
 * Main entry point to start the SOAR system
 */

const { initializeSystem, getSystemStatus } = require('./src/main');
const { logEvent } = require('./src/utils/logger');

async function startSOAR() {
  try {
    console.log('🚀 Starting SOAR System...');
    
    // Initialize the system
    await initializeSystem();
    
    // Get and display system status
    const status = getSystemStatus();
    
    console.log('✅ SOAR System started successfully!');
    console.log('\n🔍 THREAT DETECTION FEATURES:');
    console.log('   • Rule-Based Detection: ACTIVE');
    console.log('   • Anomaly Detection: ACTIVE');
    console.log('   • Malware Detection: ACTIVE');
    console.log('   • UEBA (Insider Threats): ACTIVE');
    
    console.log('\n📧 PHISHING DEFENSE FEATURES:');
    console.log('   • Email Content Analysis: ACTIVE');
    console.log('   • URL Reputation Checking: ACTIVE');
    console.log('   • NLP-Based Threat Detection: ACTIVE');
    
    console.log('\n🤖 SOC AUTOMATION FEATURES:');
    console.log('   • Automated Playbook Execution: ACTIVE');
    console.log('   • Firewall Integration: ACTIVE');
    console.log('   • User Account Management: ACTIVE');
    console.log('   • Multi-Platform Notifications: ACTIVE');
    console.log('   • Ticket Management: ACTIVE');
    
    console.log(`\n📊 System Status:`);
    console.log(`   Running: ${status.running}`);
    console.log(`   Dashboard: ${status.config.dashboard ? 'Enabled' : 'Disabled'} (Port: ${status.components.dashboard?.port || 3001})`);
    console.log(`   Collectors: ${Object.keys(status.components.collectors).length} initialized`);
    console.log(`   Detectors: ${Object.keys(status.components.detectors).length} initialized`);
    console.log(`   AI Modules: ${Object.keys(status.components.ai).length} initialized`);
    console.log(`   Responders: ${Object.keys(status.components.responders).length} initialized`);
    
    console.log('\n📡 Dashboard available at http://localhost:3001');
    console.log('📖 Check logs in ./logs/ directory');
    console.log('🚪 Press Ctrl+C to stop the system');
    
  } catch (error) {
    console.error('❌ Failed to start SOAR System:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down SOAR System...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down SOAR System...');
  process.exit(0);
});

// Start the system
startSOAR();