const https = require('https');

/**
 * Perform IP address lookup using ip-api.com free API
 * @param {string} ip - IP address to lookup
 * @returns {Promise<Object>} - IP geolocation data
 */
async function lookupIP(ip) {
  return new Promise((resolve, reject) => {
    // Validate IP address format
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) {
      reject(new Error('Invalid IP address format'));
      return;
    }
    
    // Make API request to ip-api.com
    const url = `https://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`;
    
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (result.status === 'success') {
            resolve(result);
          } else {
            reject(new Error(result.message || 'IP lookup failed'));
          }
        } catch (error) {
          reject(new Error('Failed to parse IP lookup response'));
        }
      });
    }).on('error', (error) => {
      reject(new Error(`Network error: ${error.message}`));
    });
  });
}

/**
 * Format IP lookup result for Discord embed
 * @param {Object} data - IP lookup data
 * @returns {string} - Formatted string for Discord
 */
function formatIPResult(data) {
  let result = '';
  
  if (data.country) result += `🌍 **Country:** ${data.country} (${data.countryCode})\n`;
  if (data.regionName) result += `📍 **Region:** ${data.regionName} (${data.region})\n`;
  if (data.city) result += `🏙️ **City:** ${data.city}\n`;
  if (data.zip) result += `📮 **ZIP Code:** ${data.zip}\n`;
  if (data.lat && data.lon) result += `🌐 **Coordinates:** ${data.lat}, ${data.lon}\n`;
  if (data.timezone) result += `⏰ **Timezone:** ${data.timezone}\n`;
  if (data.isp) result += `📡 **ISP:** ${data.isp}\n`;
  if (data.org) result += `🏢 **Organization:** ${data.org}\n`;
  if (data.as) result += `📶 **AS:** ${data.as}\n`;
  
  return result || 'No data available';
}

module.exports = {
  lookupIP,
  formatIPResult
};