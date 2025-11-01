/**
 * AI Command Parser Module
 * Interprets natural language commands
 */

const { logEvent } = require('../utils/logger');

/**
 * Interpret natural language command
 * @param {string} inputText - User input text
 * @returns {Promise<Object>} - Parsed command object
 */
async function interpretCommand(inputText) {
  try {
    logEvent('INFO', `Interpreting command: ${inputText}`);
    
    // In a real implementation, this would use an NLP library or API
    // For now, we'll use simple keyword matching
    
    const command = parseCommandKeywords(inputText);
    
    return {
      originalText: inputText,
      parsedCommand: command,
      confidence: calculateConfidence(inputText, command)
    };
  } catch (error) {
    logEvent('ERROR', `Failed to interpret command: ${error.message}`);
    throw error;
  }
}

/**
 * Parse command using keywords
 * @param {string} inputText - User input text
 * @returns {Object} - Parsed command
 */
function parseCommandKeywords(inputText) {
  const lowerText = inputText.toLowerCase();
  
  // Check for scan commands
  if (lowerText.includes('scan') || lowerText.includes('check')) {
    if (lowerText.includes('server') || lowerText.includes('servers')) {
      return {
        action: 'scan',
        target: 'servers',
        parameters: extractParameters(inputText)
      };
    } else if (lowerText.includes('network')) {
      return {
        action: 'scan',
        target: 'network',
        parameters: extractParameters(inputText)
      };
    } else if (lowerText.includes('email') || lowerText.includes('emails')) {
      return {
        action: 'scan',
        target: 'emails',
        parameters: extractParameters(inputText)
      };
    }
  }
  
  // Check for block commands
  if (lowerText.includes('block') || lowerText.includes('ban')) {
    if (lowerText.includes('ip')) {
      const ip = extractIP(inputText);
      return {
        action: 'block',
        target: 'ip',
        value: ip,
        parameters: extractParameters(inputText)
      };
    } else if (lowerText.includes('user') || lowerText.includes('account')) {
      const user = extractUser(inputText);
      return {
        action: 'block',
        target: 'user',
        value: user,
        parameters: extractParameters(inputText)
      };
    }
  }
  
  // Check for report commands
  if (lowerText.includes('report') || lowerText.includes('summary')) {
    if (lowerText.includes('incident') || lowerText.includes('incidents')) {
      return {
        action: 'generate_report',
        target: 'incidents',
        parameters: extractParameters(inputText)
      };
    } else if (lowerText.includes('threat') || lowerText.includes('threats')) {
      return {
        action: 'generate_report',
        target: 'threats',
        parameters: extractParameters(inputText)
      };
    }
  }
  
  // Default fallback
  return {
    action: 'unknown',
    target: 'unknown',
    parameters: extractParameters(inputText)
  };
}

/**
 * Extract parameters from input text
 * @param {string} inputText - User input text
 * @returns {Object} - Extracted parameters
 */
function extractParameters(inputText) {
  const parameters = {};
  
  // Extract time range
  if (inputText.includes('last') || inputText.includes('past')) {
    const timeMatch = inputText.match(/last (\d+) (hour|hours|day|days|week|weeks)/i);
    if (timeMatch) {
      parameters.timeRange = {
        value: parseInt(timeMatch[1]),
        unit: timeMatch[2]
      };
    }
  }
  
  // Extract priority/severity
  if (inputText.includes('high') || inputText.includes('critical')) {
    parameters.priority = 'high';
  } else if (inputText.includes('medium')) {
    parameters.priority = 'medium';
  } else if (inputText.includes('low')) {
    parameters.priority = 'low';
  }
  
  return parameters;
}

/**
 * Extract IP address from input text
 * @param {string} inputText - User input text
 * @returns {string|null} - Extracted IP address
 */
function extractIP(inputText) {
  const ipRegex = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/;
  const match = inputText.match(ipRegex);
  return match ? match[0] : null;
}

/**
 * Extract user/account from input text
 * @param {string} inputText - User input text
 * @returns {string|null} - Extracted user
 */
function extractUser(inputText) {
  // Simple extraction - in a real implementation, this would be more sophisticated
  const userRegex = /user\s+([a-zA-Z0-9_]+)/i;
  const match = inputText.match(userRegex);
  return match ? match[1] : null;
}

/**
 * Calculate confidence in parsed command
 * @param {string} inputText - Original input text
 * @param {Object} command - Parsed command
 * @returns {number} - Confidence score (0-100)
 */
function calculateConfidence(inputText, command) {
  // Simple confidence calculation based on keyword matches
  let confidence = 50; // Base confidence
  
  // Increase confidence for specific keywords
  if (command.action !== 'unknown') confidence += 20;
  if (command.target !== 'unknown') confidence += 20;
  if (Object.keys(command.parameters).length > 0) confidence += 10;
  
  return Math.min(confidence, 100);
}

module.exports = {
  interpretCommand,
  parseCommandKeywords,
  extractParameters,
  extractIP,
  extractUser,
  calculateConfidence
};