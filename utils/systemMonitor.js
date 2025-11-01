const os = require('os');

/**
 * Get system CPU usage information
 * @returns {Object} CPU usage statistics
 */
function getCPUUsage() {
  const cpus = os.cpus();
  
  let totalIdle = 0;
  let totalTick = 0;
  
  for (let i = 0; i < cpus.length; i++) {
    const cpu = cpus[i];
    for (const type in cpu.times) {
      totalTick += cpu.times[type];
    }
    totalIdle += cpu.times.idle;
  }
  
  return {
    cores: cpus.length,
    usage: Math.round((1 - totalIdle / totalTick) * 100)
  };
}

/**
 * Get system memory information
 * @returns {Object} Memory statistics
 */
function getMemoryUsage() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  
  return {
    total: Math.round(totalMem / 1024 / 1024), // MB
    used: Math.round(usedMem / 1024 / 1024), // MB
    free: Math.round(freeMem / 1024 / 1024), // MB
    percentage: Math.round((usedMem / totalMem) * 100)
  };
}

/**
 * Get bot process information
 * @param {Client} client - Discord client
 * @returns {Object} Process statistics
 */
function getProcessInfo(client) {
  const memoryUsage = process.memoryUsage();
  
  return {
    rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
    heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
    heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
    external: Math.round(memoryUsage.external / 1024 / 1024), // MB
    uptime: Math.floor(process.uptime()),
    guilds: client.guilds.cache.size,
    users: client.users.cache.size
  };
}

/**
 * Format uptime into a readable string
 * @param {number} seconds - Uptime in seconds
 * @returns {string} Formatted uptime string
 */
function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}d ${hours}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

/**
 * Get system load average
 * @returns {Object} Load average information
 */
function getLoadAverage() {
  const load = os.loadavg();
  return {
    1: load[0].toFixed(2),
    5: load[1].toFixed(2),
    15: load[2].toFixed(2)
  };
}

/**
 * Get network interface information
 * @returns {Object} Network information
 */
function getNetworkInfo() {
  const interfaces = os.networkInterfaces();
  const result = {};
  
  for (const name in interfaces) {
    const iface = interfaces[name].find(i => !i.internal && i.family === 'IPv4');
    if (iface) {
      result[name] = iface.address;
    }
  }
  
  return result;
}

/**
 * Get system information
 * @param {Client} client - Discord client
 * @returns {Object} Complete system information
 */
function getSystemInfo(client) {
  return {
    cpu: getCPUUsage(),
    memory: getMemoryUsage(),
    process: getProcessInfo(client),
    load: getLoadAverage(),
    network: getNetworkInfo(),
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname()
  };
}

/**
 * Generate rich presence text based on system information
 * @param {Client} client - Discord client
 * @param {Object} config - Rich presence configuration
 * @returns {Object} Presence configuration
 */
function generateRichPresence(client, config) {
  const systemInfo = getSystemInfo(client);
  const processInfo = systemInfo.process;
  
  // Default presence configuration
  const defaultConfig = {
    enabled: true,
    updateInterval: 30000, // 30 seconds
    displayMode: 'auto', // 'auto', 'cpu', 'memory', 'guilds', 'users'
    customText: null,
    showDetails: true
  };
  
  // Merge with provided config
  const presenceConfig = { ...defaultConfig, ...config };
  
  if (!presenceConfig.enabled) {
    return null;
  }
  
  let presence = {
    status: 'online'
  };
  
  // Generate activity based on display mode
  switch (presenceConfig.displayMode) {
    case 'cpu':
      presence.activities = [{
        name: `CPU: ${systemInfo.cpu.usage}%`,
        type: 3 // WATCHING
      }];
      break;
      
    case 'memory':
      presence.activities = [{
        name: `RAM: ${systemInfo.memory.percentage}%`,
        type: 3 // WATCHING
      }];
      break;
      
    case 'guilds':
      presence.activities = [{
        name: `${processInfo.guilds} servers`,
        type: 3 // WATCHING
      }];
      break;
      
    case 'users':
      presence.activities = [{
        name: `${processInfo.users} users`,
        type: 3 // WATCHING
      }];
      break;
      
    case 'custom':
      if (presenceConfig.customText) {
        presence.activities = [{
          name: presenceConfig.customText,
          type: 0 // PLAYING
        }];
      }
      break;
      
    case 'auto':
    default:
      // Rotate through different statuses
      const statuses = [
        { name: `CPU: ${systemInfo.cpu.usage}%`, type: 3 },
        { name: `RAM: ${systemInfo.memory.percentage}%`, type: 3 },
        { name: `${processInfo.guilds} servers`, type: 3 },
        { name: `${processInfo.users} users`, type: 3 },
        { name: `Uptime: ${formatUptime(processInfo.uptime)}`, type: 1 } // STREAMING
      ];
      
      // Select status based on time
      const statusIndex = Math.floor(Date.now() / presenceConfig.updateInterval) % statuses.length;
      presence.activities = [statuses[statusIndex]];
      break;
  }
  
  return presence;
}

module.exports = {
  getCPUUsage,
  getMemoryUsage,
  getProcessInfo,
  formatUptime,
  getLoadAverage,
  getNetworkInfo,
  getSystemInfo,
  generateRichPresence
};