/**
 * Demo Script for SOAR System
 * Demonstrates how to use the SOAR system components
 */

const { initializeSystem, processSecurityEvent, getSystemStatus } = require('../src/main');
const { logEvent } = require('../src/utils/logger');

async function runDemo() {
  try {
    // Initialize the SOAR system
    console.log('Initializing SOAR System...');
    await initializeSystem();
    
    // Check system status
    const status = getSystemStatus();
    console.log('System Status:', JSON.stringify(status, null, 2));
    
    // Simulate processing a security event
    console.log('\nProcessing security events...');
    
    // Example 1: Suspicious login event
    const suspiciousLoginEvent = {
      id: 'event-001',
      type: 'suspicious_login',
      timestamp: new Date().toISOString(),
      data: {
        username: 'user123',
        ip: '192.168.1.100',
        failedAttempts: 15,
        location: 'Unknown'
      }
    };
    
    const loginResponse = await processSecurityEvent(suspiciousLoginEvent);
    console.log('Login Event Response:', JSON.stringify(loginResponse, null, 2));
    
    // Example 2: Unusual network traffic event
    const networkEvent = {
      id: 'event-002',
      type: 'unusual_network_traffic',
      timestamp: new Date().toISOString(),
      data: {
        srcIP: '10.0.0.50',
        dstIP: '192.168.1.100',
        bytes: 1000000000, // 1GB
        protocol: 'TCP',
        port: 4444
      }
    };
    
    const networkResponse = await processSecurityEvent(networkEvent);
    console.log('Network Event Response:', JSON.stringify(networkResponse, null, 2));
    
    // Example 3: Phishing email event
    const phishingEvent = {
      id: 'event-003',
      type: 'phishing_email',
      timestamp: new Date().toISOString(),
      data: {
        from: 'suspicious@example.com',
        subject: 'Urgent: Update your account',
        body: 'Click here to verify your account: http://malicious-link.com',
        attachments: []
      }
    };
    
    const phishingResponse = await processSecurityEvent(phishingEvent);
    console.log('Phishing Event Response:', JSON.stringify(phishingResponse, null, 2));
    
    console.log('\nDemo completed successfully!');
  } catch (error) {
    console.error('Demo failed:', error);
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  runDemo();
}

module.exports = { runDemo };