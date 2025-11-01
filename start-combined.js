#!/usr/bin/env node

/**
 * Combined Start Script for Discord Bot and SOAR System
 * Main entry point to start both systems with a single command
 */

const { spawn } = require('child_process');
const path = require('path');

// Display startup banner
console.log('========================================');
console.log('   SOAR SECURITY SYSTEM STARTUP');
console.log('========================================');
console.log('');
console.log('✅ Threat Detection:     [ACTIVE]');
console.log('✅ Phishing Defense:    [ACTIVE]');
console.log('✅ SOC Automation:      [ACTIVE]');
console.log('');
console.log('Starting Discord Bot and SOAR System...');
console.log('');

// Start Discord bot
const bot = spawn('node', ['index.js'], {
  cwd: process.cwd(),
  stdio: 'inherit'
});

// Start SOAR system
const soar = spawn('node', ['src/main.js'], {
  cwd: process.cwd(),
  stdio: 'inherit'
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\nShutting down both systems...');
  bot.kill('SIGINT');
  soar.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down both systems...');
  bot.kill('SIGTERM');
  soar.kill('SIGTERM');
  process.exit(0);
});

// Handle bot process exit
bot.on('exit', (code) => {
  console.log(`Discord bot process exited with code ${code}`);
  if (code !== 0) {
    console.log('Restarting Discord bot...');
    setTimeout(() => {
      const newBot = spawn('node', ['index.js'], {
        cwd: process.cwd(),
        stdio: 'inherit'
      });
    }, 1000);
  }
});

// Handle SOAR system process exit
soar.on('exit', (code) => {
  console.log(`SOAR system process exited with code ${code}`);
  if (code !== 0) {
    console.log('Restarting SOAR system...');
    setTimeout(() => {
      const newSoar = spawn('node', ['src/main.js'], {
        cwd: process.cwd(),
        stdio: 'inherit'
      });
    }, 1000);
  }
});