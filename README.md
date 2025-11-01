# SOAR System - Security Orchestration, Automation & Response

[![GitHub](https://img.shields.io/github/license/AnandBinuArjun/soar-system)](https://github.com/AnandBinuArjun/soar-system/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/AnandBinuArjun/soar-system)](https://github.com/AnandBinuArjun/soar-system/stargazers)
[![GitHub issues](https://img.shields.io/github/issues/AnandBinuArjun/soar-system)](https://github.com/AnandBinuArjun/soar-system/issues)

An AI-assisted Security Orchestration, Automation & Response (SOAR) system built with Node.js. This system provides comprehensive threat detection, automated response capabilities, and intelligent incident management.

## 👨‍💻 Developer
**Anand aka RDLuttu** - Cybersecurity Enthusiast & Full Stack Developer

## 🚀 Features

### 🔍 Threat Detection
- **Log Analysis**: Collect and analyze system logs for suspicious activity
- **Email Security**: Detect phishing attempts and malicious emails
- **Threat Intelligence**: Integrate with VirusTotal, AbuseIPDB, and OTX
- **Network Monitoring**: Monitor network traffic for anomalies
- **Rule-Based Detection**: Customizable detection rules
- **Anomaly Detection**: Machine learning-based anomaly detection
- **Malware Detection**: File hash checking and behavior analysis
- **Phishing Detection**: NLP-based email content analysis

### 🤖 AI Capabilities
- **Natural Language Processing**: Interpret commands in plain English
- **Incident Summarization**: Automatically summarize security incidents
- **Playbook Generation**: AI-generated response playbooks

### ⚡ Automated Response
- **Playbook Execution**: Automated execution of response workflows
- **Firewall Integration**: Block IPs and domains automatically
- **User Management**: Disable accounts and reset passwords
- **Multi-Platform Notifications**: Slack, Discord, Email, and SMS alerts
- **Ticket Management**: Automatic ticket creation and updates

### 📊 Dashboard & Visualization
- **Real-time Monitoring**: Live incident and threat tracking
- **Interactive Dashboard**: Web-based management interface
- **System Statistics**: Comprehensive system metrics
- **Activity Feed**: Real-time security event feed
- **Command Console**: Direct system command execution

### 💬 Discord Bot Features
- **Smart Command Autocomplete**: Type `/` to see all available commands with descriptions
- **Moderation Tools**: Warn, mute, kick, ban with automated escalation
- **Leveling System**: Track user activity with XP and ranks
- **Auto-Response**: Custom triggers and responses
- **Welcome/Goodbye Messages**: Personalized member onboarding
- **CFX.re Monitoring**: Game server status tracking
- **Anti-Raid Protection**: Automatic detection and response to raids
- **Verification System**: Multiple verification methods for new members

## 🏗️ Architecture

```
┌────────────────────┐
│  Data Collectors   │
│(Logs, Feeds, APIs) │
└─────────┬──────────┘
          │
          ▼
┌──────────────────────────┐
│ Detection & Analysis Core│
│  (Threat, Phishing, AI)  │
└─────────┬───────────────┘
          │
          ▼
┌────────────────────────────┐
│  SOC Automation & Response │
│  (Playbooks, Blocking, IR) │
└─────────┬──────────────────┘
          │
          ▼
┌───────────────────────────────────┐
│      Dashboard / Chat Interface   │
│ (Slack, Web UI, CLI, or Discord)  │
└───────────────────────────────────┘
```

## 📦 Prerequisites

- Node.js v18 or higher
- npm (Node Package Manager)
- Git

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/AnandBinuArjun/soar-system.git
cd soar-system
```

2. Install dependencies:
```bash
npm install
```

3. Configure the system:
```bash
# Copy the example configuration file
cp config.example.json config.json
cp config/soar-config.json.example config/soar-config.json

# Edit the configuration files with your settings
nano config.json
nano config/soar-config.json
```

4. Set up your Discord bot:
   - Create a new application at https://discord.com/developers/applications
   - Create a bot and copy the token
   - Add the token to your `config.json` file
   - Set up OAuth2 redirect URL for dashboard authentication

## ▶️ Running the System

### Method 1: Using npm scripts (Recommended)

Start both Discord bot and SOAR system:
```bash
npm run start:combined
```

Start only the Discord bot:
```bash
npm run start:bot
```

Start only the SOAR system:
```bash
npm run start:soar
```

### Method 2: Using batch files (Windows)

Start both systems:
```bash
start.bat
```

Start only the web dashboard:
```bash
start-web.bat
```

### Method 3: Manual execution

Start the Discord bot:
```bash
node index.js
```

Start the SOAR system:
```bash
node src/main.js
```

## 🌐 Accessing Dashboards

- **Discord Bot Dashboard**: http://localhost:3000
- **SOAR System Dashboard**: http://localhost:3002

## 🐙 GitHub Repository

This project is hosted on GitHub at: [https://github.com/AnandBinuArjun/soar-system](https://github.com/AnandBinuArjun/soar-system)

### Repository Structure
- `src/` - Main SOAR system source code
- `commands/` - Discord bot commands
- `events/` - Discord bot event handlers
- `utils/` - Utility functions and modules
- `web/` - Web dashboard and API
- `config/` - Configuration files
- `examples/` - Example scripts and demos
- `docs/` - Documentation files

### GitHub Features
- 🌟 Star the repository to show your support
- 🍴 Fork the repository to contribute
- 🐛 Report issues on the GitHub issue tracker
- 📥 Submit pull requests for improvements
- 👁️ Watch the repository for updates

## 🐳 Docker Deployment

### Single Container Deployment

1. Build the Docker image:
```bash
npm run docker:build
```

2. Run the container:
```bash
npm run docker:run
```

### Multi-Container Deployment with Docker Compose

1. Start all services:
```bash
docker-compose up -d
```

2. Stop all services:
```bash
docker-compose down
```

The Docker Compose setup includes:
- SOAR System application from https://github.com/AnandBinuArjun/soar-system
- MongoDB for data storage
- Redis for caching (optional)

## ⚙️ Configuration

### Discord Bot Configuration (`config.json`)
Key configuration sections include:
- **Bot Settings**: Prefix, status settings
- **Database**: Database path and backup settings
- **Moderation**: Spam protection, bad words filter, link/invite filters
- **Leveling**: XP system configuration
- **Welcome/Goodbye**: Member onboarding messages
- **CFX Monitoring**: Game server monitoring settings
- **Logging**: Event logging configuration
- **Rich Presence**: Bot status display settings

### SOAR System Configuration (`config/soar-config.json`)
Key configuration sections include:
- **Collectors**: Log sources, email servers, threat feeds, network interfaces
- **Detectors**: Enable/disable different detection modules
- **AI**: Configure AI capabilities
- **Responders**: Integration with firewall, user management, notifications, ticketing
- **Dashboard**: Web interface settings
- **Scheduling**: Cron schedules for recurring tasks

## 🧪 Development

For development with auto-reload:
```bash
npm run dev
```

For development with Docker:
```
docker-compose -f docker-compose.dev.yml up
```

## 🧪 Testing

Run tests:
``bash
npm test
```

## 📚 Available Discord Bot Commands

Type `/` in any chat to see all available commands with autocomplete suggestions:

### Moderation Commands
- `/warn <user> [reason]` - Warn a user
- `/mute <user> [duration] [reason]` - Mute a user
- `/kick <user> [reason]` - Kick a user
- `/ban <user> [duration] [reason]` - Ban a user
- `/unban <userid> [reason]` - Unban a user
- `/modlogs <user>` - View moderation logs for a user
- `/quickaction <warn/mute/kick> <user>` - Quick moderation with confirmation

### Leveling Commands
- `/rank [user]` - View your current rank and XP
- `/leaderboard` - View the server XP leaderboard

### Auto-Response Commands
- `/autoresponse add <trigger> <response>` - Add a new auto-response
- `/autoresponse remove <trigger>` - Remove an auto-response
- `/autoresponse list` - List all auto-responses

### Welcome Commands
- `/welcome setup <enabled> <channel> <message>` - Set up welcome messages
- `/welcome goodbye <enabled> <channel> <message>` - Set up goodbye messages

### Logging Commands
- `/setlog <channel>` - Set the log channel for the server

### CFX.re Monitoring Commands
- `/cfxmonitor setup <enabled> [channel]` - Set up CFX.re status monitoring
- `/cfxmonitor status` - Check current CFX.re status
- `/cfxmonitor settings` - View current monitoring settings

### Anti-Raid & Security Commands
- `/lockdown enable [channel]` - Lockdown a channel to prevent messages
- `/lockdown disable [channel]` - Unlock a channel
- `/lockdown status [channel]` - Check lockdown status
- `/verification setup <enabled> <role> [method]` - Set up member verification system
- `/verification settings` - View verification settings

### Moderation Report Commands
- `/modreport summary` - Generate moderation report
- `/modreport analytics` - Generate detailed analytics
- `/modreport filter [type] [user] [moderator]` - Filter moderation cases

### Dashboard & Button Commands
- `/dashboard` - Open the bot dashboard with quick access buttons
- `/buttons moderation <user>` - Show moderation action buttons
- `/buttons user <user>` - Show user management buttons
- `/buttons server` - Show server management buttons

### Activity Log Commands
- `/activitylog [type] [limit]` - View bot activity logs

### Configuration Commands
- `/config view` - View current bot configuration
- `/config set <key> <value>` - Set a configuration value
- `/config reset` - Reset configuration to default
- `/richpresence view` - View rich presence settings
- `/richpresence configure` - Configure rich presence
- `/richpresence reset` - Reset rich presence to defaults

### Settings Commands
- `/settings view` - View current bot settings (Admin only)
- `/settings set <setting> <value>` - Modify bot settings (Admin only)
- `/stats` - View bot statistics
- `/help` - Display help information
- `/commands` - Browse all available bot commands

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🐛 Bug Reports & Feature Requests

Please use the GitHub issue tracker to report bugs or suggest features:
- **Bug Reports**: Create an issue with detailed information about the problem
- **Feature Requests**: Create an issue describing the feature you'd like to see

## ❤️ Acknowledgments

- Thanks to the cybersecurity community for their continuous support
- Inspired by various SOAR platforms and security automation tools
- Built with Node.js, Discord.js, and Express.js

---

<p align="center">
  Made with ❤️ by Anand aka RDLuttu for the cybersecurity community
</p>