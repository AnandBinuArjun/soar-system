/**
 * Phishing Detector Module
 * Detects phishing attempts using NLP and URL reputation
 */

const axios = require('axios');
const { logEvent } = require('../utils/logger');

/**
 * Analyze email content for phishing indicators
 * @param {Object} email - Email object to analyze
 * @returns {Promise<Object>} - Analysis results
 */
async function analyzeEmailContent(email) {
  try {
    logEvent('INFO', `Analyzing email for phishing indicators: ${email.id}`);
    
    // Check for suspicious URLs
    const urlAnalysis = await analyzeURLsInEmail(email);
    
    // Check for suspicious content
    const contentAnalysis = analyzeEmailContentText(email);
    
    // Advanced NLP analysis for phishing indicators
    const nlpAnalysis = await performNLPAnalysis(email);
    
    // Calculate overall risk score
    const riskScore = calculatePhishingRiskScore(urlAnalysis, contentAnalysis, nlpAnalysis);
    
    return {
      emailId: email.id,
      riskScore: riskScore,
      urlAnalysis: urlAnalysis,
      contentAnalysis: contentAnalysis,
      nlpAnalysis: nlpAnalysis,
      isPhishing: riskScore > 70
    };
  } catch (error) {
    logEvent('ERROR', `Failed to analyze email content: ${error.message}`);
    throw error;
  }
}

/**
 * Analyze URLs in email for reputation
 * @param {Object} email - Email object
 * @returns {Promise<Object>} - URL analysis results
 */
async function analyzeURLsInEmail(email) {
  // Extract URLs from email body
  const urlRegex = /https?:\/\/[^\s]+/g;
  const urls = email.body.match(urlRegex) || [];
  
  const urlResults = [];
  
  for (const url of urls) {
    try {
      // Check URL reputation (mock implementation)
      const reputation = await checkURLReputation(url);
      urlResults.push({
        url: url,
        reputation: reputation
      });
    } catch (error) {
      urlResults.push({
        url: url,
        error: error.message
      });
    }
  }
  
  return urlResults;
}

/**
 * Check URL reputation
 * @param {string} url - URL to check
 * @returns {Promise<Object>} - Reputation data
 */
async function checkURLReputation(url) {
  // In a real implementation, this would connect to URL reputation services
  // For now, we'll return mock data
  return {
    url: url,
    isMalicious: false,
    riskScore: 20,
    categories: ['business', 'shopping']
  };
}

/**
 * Analyze email content text for phishing indicators
 * @param {Object} email - Email object
 * @returns {Object} - Content analysis results
 */
function analyzeEmailContentText(email) {
  const indicators = [];
  
  // Check for urgent language
  const urgentPhrases = ['urgent', 'immediate', 'act now', 'limited time', 'asap', 'hurry', 'quick', 'rush'];
  for (const phrase of urgentPhrases) {
    if (email.body.toLowerCase().includes(phrase) || email.subject.toLowerCase().includes(phrase)) {
      indicators.push({
        type: 'urgent_language',
        severity: 'medium',
        description: `Contains urgent phrase: ${phrase}`
      });
    }
  }
  
  // Check for suspicious sender
  if (email.from.includes('bank') && !email.from.includes('@officialbank.com')) {
    indicators.push({
      type: 'spoofed_sender',
      severity: 'high',
      description: 'Potential spoofed sender'
    });
  }
  
  // Check for suspicious requests
  const suspiciousRequests = ['password', 'credit card', 'social security', 'ssn', 'account', 'verify', 'confirm'];
  for (const request of suspiciousRequests) {
    if (email.body.toLowerCase().includes(request)) {
      indicators.push({
        type: 'suspicious_request',
        severity: 'high',
        description: `Requests sensitive information: ${request}`
      });
    }
  }
  
  // Check for grammatical errors (common in phishing emails)
  const bodyText = email.body.toLowerCase();
  const grammarErrors = checkGrammarErrors(bodyText);
  if (grammarErrors > 3) {
    indicators.push({
      type: 'grammar_errors',
      severity: 'medium',
      description: `Contains multiple grammatical errors: ${grammarErrors}`
    });
  }
  
  return {
    indicators: indicators
  };
}

/**
 * Calculate phishing risk score
 * @param {Object} urlAnalysis - URL analysis results
 * @param {Object} contentAnalysis - Content analysis results
 * @returns {number} - Risk score (0-100)
 */
function calculatePhishingRiskScore(urlAnalysis, contentAnalysis, nlpAnalysis = null) {
  let score = 0;
  
  // Add score from URL analysis
  for (const urlResult of urlAnalysis) {
    if (urlResult.reputation && urlResult.reputation.isMalicious) {
      score += 50;
    } else if (urlResult.reputation) {
      score += urlResult.reputation.riskScore / 2;
    }
  }
  
  // Add score from content analysis
  for (const indicator of contentAnalysis.indicators) {
    switch (indicator.severity) {
      case 'low':
        score += 10;
        break;
      case 'medium':
        score += 30;
        break;
      case 'high':
        score += 50;
        break;
    }
  }
  
  // Add score from NLP analysis if available
  if (nlpAnalysis) {
    score += nlpAnalysis.riskScore;
  }
  
  return Math.min(score, 100);
}

/**
 * Perform advanced NLP analysis on email content
 * @param {Object} email - Email object to analyze
 * @returns {Promise<Object>} - NLP analysis results
 */
async function performNLPAnalysis(email) {
  // In a real implementation, this would use a library like natural or an API like OpenAI
  // For now, we'll implement a mock NLP analysis
  
  const analysis = {
    sentiment: analyzeSentiment(email.body),
    entities: extractEntities(email.body),
    topics: extractTopics(email.subject, email.body),
    riskScore: 0
  };
  
  // Calculate risk score based on NLP analysis
  analysis.riskScore = calculateNLPRiskScore(analysis);
  
  return analysis;
}

/**
 * Analyze sentiment of text
 * @param {string} text - Text to analyze
 * @returns {Object} - Sentiment analysis results
 */
function analyzeSentiment(text) {
  // Simple sentiment analysis based on keyword matching
  const negativeWords = ['urgent', 'immediate', 'act now', 'limited time', 'warning', 'alert', 'suspicious', 'fraud'];
  const positiveWords = ['thank you', 'best regards', 'sincerely', 'appreciate'];
  
  let score = 0;
  
  for (const word of negativeWords) {
    if (text.toLowerCase().includes(word)) {
      score -= 1;
    }
  }
  
  for (const word of positiveWords) {
    if (text.toLowerCase().includes(word)) {
      score += 1;
    }
  }
  
  let sentiment;
  if (score < -2) {
    sentiment = 'very_negative';
  } else if (score < 0) {
    sentiment = 'negative';
  } else if (score === 0) {
    sentiment = 'neutral';
  } else if (score <= 2) {
    sentiment = 'positive';
  } else {
    sentiment = 'very_positive';
  }
  
  return {
    score: score,
    sentiment: sentiment
  };
}

/**
 * Extract entities from text
 * @param {string} text - Text to analyze
 * @returns {Array} - Extracted entities
 */
function extractEntities(text) {
  // Simple entity extraction
  const entities = [];
  
  // Extract email addresses
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = text.match(emailRegex) || [];
  
  for (const email of emails) {
    entities.push({
      type: 'email',
      value: email
    });
  }
  
  // Extract URLs
  const urlRegex = /https?:\/\/[\w\.-]+[\w\/\-?=%.]*[\w\/\-]/g;
  const urls = text.match(urlRegex) || [];
  
  for (const url of urls) {
    entities.push({
      type: 'url',
      value: url
    });
  }
  
  // Extract phone numbers
  const phoneRegex = /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g;
  const phones = text.match(phoneRegex) || [];
  
  for (const phone of phones) {
    entities.push({
      type: 'phone',
      value: phone
    });
  }
  
  return entities;
}

/**
 * Extract topics from subject and body
 * @param {string} subject - Email subject
 * @param {string} body - Email body
 * @returns {Array} - Extracted topics
 */
function extractTopics(subject, body) {
  // Simple topic extraction based on keyword matching
  const topics = [];
  
  const topicKeywords = {
    'account': ['account', 'login', 'password', 'username', 'profile'],
    'financial': ['bank', 'money', 'payment', 'credit', 'debit', 'transaction'],
    'security': ['security', 'verify', 'confirm', 'authenticate', 'suspicious'],
    'urgent': ['urgent', 'immediate', 'asap', 'hurry', 'quick'],
    'offer': ['offer', 'deal', 'discount', 'sale', 'promotion']
  };
  
  const text = (subject + ' ' + body).toLowerCase();
  
  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        if (!topics.includes(topic)) {
          topics.push(topic);
        }
        break;
      }
    }
  }
  
  return topics;
}

/**
 * Calculate risk score based on NLP analysis
 * @param {Object} analysis - NLP analysis results
 * @returns {number} - Risk score (0-30)
 */
function calculateNLPRiskScore(analysis) {
  let score = 0;
  
  // Add score based on sentiment
  if (analysis.sentiment.sentiment === 'very_negative') {
    score += 15;
  } else if (analysis.sentiment.sentiment === 'negative') {
    score += 10;
  } else if (analysis.sentiment.sentiment === 'positive' || analysis.sentiment.sentiment === 'very_positive') {
    score += 5; // Legitimate emails are often positive
  }
  
  // Add score based on entities
  const suspiciousEntities = analysis.entities.filter(e => e.type === 'url' || e.type === 'email');
  score += Math.min(suspiciousEntities.length * 5, 10);
  
  // Add score based on topics
  const suspiciousTopics = analysis.topics.filter(t => t === 'account' || t === 'financial' || t === 'security');
  score += Math.min(suspiciousTopics.length * 5, 10);
  
  return Math.min(score, 30);
}

/**
 * Check for grammatical errors in text
 * @param {string} text - Text to check
 * @returns {number} - Number of grammatical errors
 */
function checkGrammarErrors(text) {
  let errors = 0;
  
  // Check for common grammatical errors in phishing emails
  
  // Check for excessive exclamation marks
  const exclamationCount = (text.match(/!/g) || []).length;
  if (exclamationCount > 3) {
    errors += 1;
  }
  
  // Check for excessive capital letters
  const capitalRatio = (text.match(/[A-Z]/g) || []).length / text.length;
  if (capitalRatio > 0.3) {
    errors += 1;
  }
  
  // Check for missing spaces after punctuation
  const missingSpaces = (text.match(/[.!?][A-Za-z]/g) || []).length;
  errors += missingSpaces;
  
  // Check for repeated words
  const repeatedWords = (text.match(/\b(\w+)\s+\1\b/gi) || []).length;
  errors += repeatedWords;
  
  return errors;
}

module.exports = {
  analyzeEmailContent,
  analyzeURLsInEmail,
  checkURLReputation,
  analyzeEmailContentText,
  calculatePhishingRiskScore,
  performNLPAnalysis,
  analyzeSentiment,
  extractEntities,
  extractTopics,
  calculateNLPRiskScore,
  checkGrammarErrors
};