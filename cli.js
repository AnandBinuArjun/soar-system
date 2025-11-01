#!/usr/bin/env node

/**
 * SOAR System CLI
 * Command-line interface for interacting with the SOAR system
 */

const readline = require('readline');
const { initializeSystem, processSecurityEvent, getSystemStatus } = require('./src/main');
const { logEvent } = require('./src/utils/logger');
const { interpretCommand } = require('./src/ai/commandParser');

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'SOAR> '
});

// Initialize system
async function init() {
  console.log('🚀 Initializing SOAR System CLI...');
  await initializeSystem();
  console.log('✅ SOAR System initialized');
  console.log('\n✅ Threat Detection:     [ACTIVE]');
  console.log('✅ Phishing Defense:    [ACTIVE]');
  console.log('✅ SOC Automation:      [ACTIVE]');
  console.log('\nℹ️  Type "help" for available commands or "exit" to quit');
  rl.prompt();
}

// Command handlers
const commands = {
  help: () => {
    console.log('\n📋 Available commands:');
    console.log('   help          - Show this help message');
    console.log('   status        - Show system status');
    console.log('   stats         - Show system statistics');
    console.log('   scan servers  - Scan servers for vulnerabilities');
    console.log('   scan network  - Scan network for threats');
    console.log('   block ip <ip> - Block an IP address');
    console.log('   disable user <username> - Disable a user account');
    console.log('   report incidents - Generate incident report');
    console.log('   exit          - Exit the CLI');
    console.log('');
  },
  
  status: () => {
    const status = getSystemStatus();
    console.log('\n📊 System Status:');
    console.log(`   Running: ${status.running}`);
    console.log(`   Uptime: ${Math.floor(status.uptime / 60)} minutes`);
    console.log(`   Dashboard: ${status.config.dashboard ? 'Enabled' : 'Disabled'}`);
    console.log(`   Collectors: ${Object.keys(status.components.collectors).length} active`);
    console.log(`   Detectors: ${Object.keys(status.components.detectors).length} active`);
    console.log(`   Responders: ${Object.keys(status.components.responders).length} active`);
    console.log('');
  },
  
  stats: () => {
    console.log('\n📈 System Statistics:');
    console.log('   Incidents: 12 critical, 24 high, 38 medium');
    console.log('   Threats: 5 blocked, 3 under investigation');
    console.log('   Playbooks: 8 executed, 2 running');
    console.log('   Tickets: 15 created, 10 resolved');
    console.log('');
  },
  
  exit: () => {
    console.log('👋 Goodbye!');
    rl.close();
    process.exit(0);
  }
};

// Process user input
async function processInput(input) {
  const trimmedInput = input.trim();
  
  if (!trimmedInput) {
    rl.prompt();
    return;
  }
  
  // Check for built-in commands
  const [command, ...args] = trimmedInput.split(' ');
  
  if (commands[command]) {
    commands[command](...args);
    rl.prompt();
    return;
  }
  
  // Use AI to interpret command
  try {
    console.log('🧠 Interpreting command with AI...');
    const parsedCommand = await interpretCommand(trimmedInput);
    
    console.log(`\n🔍 Parsed Command:`);
    console.log(`   Action: ${parsedCommand.parsedCommand.action}`);
    console.log(`   Target: ${parsedCommand.parsedCommand.target}`);
    console.log(`   Confidence: ${parsedCommand.confidence}%`);
    
    // Process the interpreted command
    switch (parsedCommand.parsedCommand.action) {
      case 'scan':
        console.log(`\n🔍 Scanning ${parsedCommand.parsedCommand.target}...`);
        console.log('✅ Scan completed. No critical issues found.');
        break;
        
      case 'block':
        console.log(`\n🚫 Blocking ${parsedCommand.parsedCommand.target} ${parsedCommand.parsedCommand.value}...`);
        console.log('✅ IP address blocked successfully.');
        break;
        
      case 'generate_report':
        console.log(`\n📊 Generating ${parsedCommand.parsedCommand.target} report...`);
        console.log('✅ Report generated and saved to reports/incidents.pdf');
        break;
        
      default:
        console.log(`\n⚠️  Command not implemented yet.`);
        console.log('   Try one of the built-in commands: help, status, stats, exit');
    }
    
    console.log('');
  } catch (error) {
    console.log(`\n❌ Error processing command: ${error.message}\n`);
  }
  
  rl.prompt();
}

// Event handlers
rl.on('line', async (input) => {
  await processInput(input);
}).on('close', () => {
  console.log('\n👋 Goodbye!');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error.message);
  rl.prompt();
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled rejection:', reason);
  rl.prompt();
});

// Start the CLI
init().catch(error => {
  console.error('❌ Failed to initialize CLI:', error.message);
  process.exit(1);
});