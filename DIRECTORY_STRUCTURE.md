# SOAR System Directory Structure

```
soar-system/
├── config/
│   └── soar-config.json          # System configuration file
├── src/
│   ├── collectors/               # Data collection modules
│   │   ├── logCollector.js       # System log collection
│   │   ├── emailCollector.js     # Email collection and analysis
│   │   ├── threatFeedCollector.js # Threat intelligence feeds
│   │   └── networkCollector.js   # Network traffic monitoring
│   ├── detectors/                # Threat detection modules
│   │   ├── ruleBasedDetector.js  # Rule-based threat detection
│   │   ├── anomalyDetector.js    # Anomaly detection
│   │   ├── malwareDetector.js    # Malware detection
│   │   └── phishingDetector.js   # Phishing detection
│   ├── ai/                       # AI and NLP modules
│   │   ├── commandParser.js      # Natural language command parsing
│   │   ├── incidentSummarizer.js # Incident summarization
│   │   └── playbookGenerator.js  # AI-generated playbooks
│   ├── responders/               # Automated response modules
│   │   ├── playbookRunner.js     # Playbook execution
│   │   ├── firewallActions.js    # Firewall integration
│   │   ├── userActions.js        # User account management
│   │   ├── notifier.js           # Multi-platform notifications
│   │   └── ticketManager.js      # Ticketing system integration
│   ├── utils/                    # Utility modules
│   │   ├── logger.js             # Centralized logging
│   │   ├── configLoader.js       # Configuration management
│   │   ├── auth.js               # Authentication and authorization
│   │   └── cryptoTools.js        # Cryptographic functions
│   ├── dashboard/                # Web dashboard
│   │   ├── api.js                # REST API and WebSocket server
│   │   └── webUI/                # Web interface files
│   │       └── index.html        # Main dashboard page
│   ├── __tests__/                # Unit and integration tests
│   │   └── system.test.js        # System tests
│   └── main.js                   # Main entry point
├── examples/
│   └── demo.js                   # Demonstration script
├── logs/                         # Log files (created at runtime)
├── start-soar.js                 # System startup script
├── package.json                  # Node.js package configuration
├── README.md                     # Project documentation
└── DIRECTORY_STRUCTURE.md        # This file
```

## Component Overview

### Collectors
Responsible for gathering security data from various sources:
- **Log Collector**: Collects system logs from files, APIs, and syslog
- **Email Collector**: Fetches and analyzes emails for phishing attempts
- **Threat Feed Collector**: Integrates with threat intelligence sources
- **Network Collector**: Monitors network traffic for anomalies

### Detectors
Analyzes collected data to identify potential threats:
- **Rule-Based Detector**: Applies predefined rules to detect threats
- **Anomaly Detector**: Uses statistical methods to find unusual patterns
- **Malware Detector**: Checks files and hashes against threat databases
- **Phishing Detector**: Analyzes email content for phishing indicators

### AI Modules
Provides intelligent capabilities:
- **Command Parser**: Interprets natural language commands
- **Incident Summarizer**: Creates concise summaries of security incidents
- **Playbook Generator**: Generates response playbooks using AI

### Responders
Executes automated responses to detected threats:
- **Playbook Runner**: Executes predefined response workflows
- **Firewall Actions**: Blocks IPs and domains
- **User Actions**: Manages user accounts and access
- **Notifier**: Sends alerts through multiple channels
- **Ticket Manager**: Creates and manages incident tickets

### Utilities
Provides common functionality:
- **Logger**: Centralized logging system
- **Config Loader**: Configuration management
- **Auth**: Authentication and authorization
- **Crypto Tools**: Cryptographic functions

### Dashboard
Web-based interface for system management:
- **API**: REST API and WebSocket server
- **Web UI**: User interface for monitoring and control

## Entry Points

- **start-soar.js**: Main startup script
- **src/main.js**: Core system initialization
- **examples/demo.js**: Demonstration script