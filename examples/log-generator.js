/**
 * Log Generator
 * Generates sample log entries for testing purposes
 */

const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Log file path
const logFile = path.join(logsDir, 'system.log');

// Sample log entries
const logTemplates = [
  {
    level: 'INFO',
    message: 'User login successful',
    template: (id) => `INFO [${new Date().toISOString()}] User ${id} logged in successfully from 192.168.1.${Math.floor(Math.random() * 255)}`
  },
  {
    level: 'WARN',
    message: 'Failed login attempt',
    template: (id) => `WARN [${new Date().toISOString()}] Failed login attempt for user ${id} from 192.168.1.${Math.floor(Math.random() * 255)}`
  },
  {
    level: 'ERROR',
    message: 'File access denied',
    template: (id) => `ERROR [${new Date().toISOString()}] Access denied to file /sensitive/data${id}.txt`
  },
  {
    level: 'INFO',
    message: 'System backup completed',
    template: () => `INFO [${new Date().toISOString()}] System backup completed successfully`
  },
  {
    level: 'WARN',
    message: 'High CPU usage',
    template: () => `WARN [${new Date().toISOString()}] CPU usage at ${80 + Math.floor(Math.random() * 20)}%`
  },
  {
    level: 'ERROR',
    message: 'Database connection failed',
    template: () => `ERROR [${new Date().toISOString()}] Database connection failed: timeout`
  }
];

// Generate log entries
function generateLogs(count = 100) {
  console.log(`📝 Generating ${count} log entries...`);
  
  for (let i = 0; i < count; i++) {
    // Randomly select a log template
    const template = logTemplates[Math.floor(Math.random() * logTemplates.length)];
    
    // Generate log entry
    const logEntry = template.template(i);
    
    // Write to log file
    fs.appendFileSync(logFile, logEntry + '\n');
    
    // Print to console every 10 entries
    if (i % 10 === 0) {
      console.log(`   Generated ${i} entries...`);
    }
  }
  
  console.log(`✅ Generated ${count} log entries in ${logFile}`);
}

// Generate suspicious log entries
function generateSuspiciousLogs() {
  console.log('🚨 Generating suspicious log entries...');
  
  // Multiple failed login attempts
  for (let i = 0; i < 15; i++) {
    const logEntry = `WARN [${new Date(Date.now() - 1000 * 60 * 5).toISOString()}] Failed login attempt for user admin from 192.168.1.100`;
    fs.appendFileSync(logFile, logEntry + '\n');
  }
  
  // Suspicious file access
  const suspiciousEntry = `ERROR [${new Date().toISOString()}] Unauthorized access to /etc/passwd`;
  fs.appendFileSync(logFile, suspiciousEntry + '\n');
  
  // Unusual network traffic
  const networkEntry = `INFO [${new Date().toISOString()}] Large data transfer: 1000MB to external IP 192.168.1.100`;
  fs.appendFileSync(logFile, networkEntry + '\n');
  
  console.log('✅ Generated suspicious log entries');
}

// Clear existing log file
function clearLogs() {
  console.log('🗑️  Clearing existing log file...');
  fs.writeFileSync(logFile, '');
  console.log('✅ Log file cleared');
}

// Main function
function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--clear')) {
    clearLogs();
  }
  
  if (args.includes('--suspicious')) {
    generateSuspiciousLogs();
  } else {
    const count = parseInt(args[0]) || 100;
    generateLogs(count);
  }
  
  console.log(`\n📂 Log file location: ${logFile}`);
  console.log(`\n💡 Usage examples:`);
  console.log(`   node examples/log-generator.js          # Generate 100 normal logs`);
  console.log(`   node examples/log-generator.js 500      # Generate 500 normal logs`);
  console.log(`   node examples/log-generator.js --clear  # Clear existing logs`);
  console.log(`   node examples/log-generator.js --suspicious # Generate suspicious logs`);
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = { generateLogs, generateSuspiciousLogs, clearLogs };