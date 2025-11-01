/**
 * System Tests for SOAR System
 */

const { initializeSystem, getSystemStatus, shutdownSystem } = require('../main');
const { logEvent } = require('../utils/logger');

describe('SOAR System', () => {
  beforeAll(async () => {
    // Initialize the system before running tests
    await initializeSystem();
  });

  afterAll(async () => {
    // Shutdown the system after running tests
    await shutdownSystem();
  });

  test('System initializes correctly', () => {
    const status = getSystemStatus();
    expect(status.running).toBe(true);
    expect(status.components).toBeDefined();
  });

  test('All collectors are initialized', () => {
    const status = getSystemStatus();
    
    // Check that collectors are initialized
    expect(status.components.collectors.log).toBeDefined();
    expect(status.components.collectors.email).toBeDefined();
    expect(status.components.collectors.threatFeed).toBeDefined();
    expect(status.components.collectors.network).toBeDefined();
  });

  test('All detectors are initialized', () => {
    const status = getSystemStatus();
    
    // Check that detectors are initialized
    expect(status.components.detectors.ruleBased).toBeDefined();
    expect(status.components.detectors.anomaly).toBeDefined();
    expect(status.components.detectors.malware).toBeDefined();
    expect(status.components.detectors.phishing).toBeDefined();
  });

  test('All AI modules are initialized', () => {
    const status = getSystemStatus();
    
    // Check that AI modules are initialized
    expect(status.components.ai.commandParser).toBeDefined();
    expect(status.components.ai.incidentSummarizer).toBeDefined();
    expect(status.components.ai.playbookGenerator).toBeDefined();
  });

  test('All responders are initialized', () => {
    const status = getSystemStatus();
    
    // Check that responders are initialized
    expect(status.components.responders.playbookRunner).toBeDefined();
    expect(status.components.responders.firewall).toBeDefined();
    expect(status.components.responders.userActions).toBeDefined();
    expect(status.components.responders.notifier).toBeDefined();
    expect(status.components.responders.ticketManager).toBeDefined();
  });

  test('Dashboard is enabled', () => {
    const status = getSystemStatus();
    expect(status.config.dashboard).toBe(true);
  });
});