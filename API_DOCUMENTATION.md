# SOAR System API Documentation

## Overview

The SOAR System provides a RESTful API for interacting with the security orchestration platform. The API allows you to manage incidents, threats, and execute security operations programmatically.

## Authentication

All API requests require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Base URL

```
http://localhost:3001/api
```

## Endpoints

### Health Check

#### GET `/health`

Check if the API is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-10-31T10:30:00.000Z"
}
```

### Incidents

#### GET `/incidents`

Retrieve a list of incidents.

**Query Parameters:**
- `severity` (optional): Filter by severity (critical, high, medium, low)
- `status` (optional): Filter by status (new, investigating, containment, etc.)
- `limit` (optional): Limit the number of results (default: 50)

**Response:**
```json
{
  "incidents": [
    {
      "id": "INC-001",
      "title": "Phishing Email Detected",
      "description": "Multiple phishing emails detected from suspicious sender",
      "severity": "high",
      "status": "investigating",
      "assignedTo": "analyst1",
      "createdAt": "2025-10-31T09:30:00.000Z",
      "updatedAt": "2025-10-31T10:00:00.000Z"
    }
  ],
  "count": 1,
  "total": 15
}
```

#### GET `/incidents/:id`

Retrieve a specific incident by ID.

**Response:**
```json
{
  "id": "INC-001",
  "title": "Phishing Email Detected",
  "description": "Multiple phishing emails detected from suspicious sender",
  "severity": "high",
  "status": "investigating",
  "assignedTo": "analyst1",
  "createdAt": "2025-10-31T09:30:00.000Z",
  "updatedAt": "2025-10-31T10:00:00.000Z"
}
```

#### POST `/incidents`

Create a new incident.

**Request Body:**
```json
{
  "title": "Unauthorized Access Attempt",
  "description": "Multiple failed login attempts detected",
  "severity": "medium",
  "assignedTo": "analyst2"
}
```

**Response:**
```json
{
  "id": "INC-016",
  "title": "Unauthorized Access Attempt",
  "description": "Multiple failed login attempts detected",
  "severity": "medium",
  "status": "new",
  "assignedTo": "analyst2",
  "createdAt": "2025-10-31T10:30:00.000Z",
  "updatedAt": "2025-10-31T10:30:00.000Z"
}
```

#### PUT `/incidents/:id`

Update an existing incident.

**Request Body:**
```json
{
  "status": "containment",
  "assignedTo": "admin1"
}
```

**Response:**
```json
{
  "id": "INC-001",
  "title": "Phishing Email Detected",
  "description": "Multiple phishing emails detected from suspicious sender",
  "severity": "high",
  "status": "containment",
  "assignedTo": "admin1",
  "createdAt": "2025-10-31T09:30:00.000Z",
  "updatedAt": "2025-10-31T10:30:00.000Z"
}
```

### Threats

#### GET `/threats`

Retrieve a list of threats.

**Query Parameters:**
- `type` (optional): Filter by type (ip, domain, hash)
- `threatLevel` (optional): Filter by threat level (critical, high, medium, low)
- `limit` (optional): Limit the number of results (default: 50)

**Response:**
```json
{
  "threats": [
    {
      "id": "THREAT-001",
      "indicator": "192.168.1.100",
      "type": "ip",
      "threatLevel": "high",
      "source": "AbuseIPDB",
      "lastSeen": "2025-10-31T10:00:00.000Z"
    }
  ],
  "count": 1,
  "total": 8
}
```

#### GET `/threats/:id`

Retrieve a specific threat by ID.

**Response:**
```json
{
  "id": "THREAT-001",
  "indicator": "192.168.1.100",
  "type": "ip",
  "threatLevel": "high",
  "source": "AbuseIPDB",
  "lastSeen": "2025-10-31T10:00:00.000Z"
}
```

### Statistics

#### GET `/stats`

Retrieve system statistics.

**Response:**
```json
{
  "incidents": {
    "total": 15,
    "bySeverity": {
      "critical": 3,
      "high": 5,
      "medium": 7,
      "low": 0
    },
    "byStatus": {
      "new": 2,
      "investigating": 8,
      "containment": 3,
      "eradication": 1,
      "recovery": 1,
      "closed": 0
    }
  },
  "threats": {
    "total": 8,
    "byType": {
      "ip": 4,
      "domain": 3,
      "hash": 1
    },
    "byLevel": {
      "critical": 1,
      "high": 3,
      "medium": 4,
      "low": 0
    }
  },
  "timestamp": "2025-10-31T10:30:00.000Z"
}
```

### Commands

#### POST `/commands/execute`

Execute a command through the SOAR system.

**Request Body:**
```json
{
  "command": "scan servers for vulnerabilities"
}
```

**Response:**
```json
{
  "command": "scan servers for vulnerabilities",
  "status": "executed",
  "output": "Command \"scan servers for vulnerabilities\" executed successfully",
  "timestamp": "2025-10-31T10:30:00.000Z"
}
```

## WebSocket API

The SOAR system also provides real-time updates through WebSocket connections.

### Connection

Connect to `ws://localhost:3001` to receive real-time updates.

### Events

- `incidentCreated`: Fired when a new incident is created
- `incidentUpdated`: Fired when an incident is updated
- `commandExecuted`: Fired when a command is executed

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message"
}
```

### Common HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Rate Limiting

The API implements rate limiting to prevent abuse. Clients are limited to 1000 requests per hour.

## Examples

### Python Example

```python
import requests

# Set up authentication
headers = {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
}

# Get incidents
response = requests.get('http://localhost:3001/api/incidents', headers=headers)
incidents = response.json()

# Create new incident
new_incident = {
    'title': 'Test Incident',
    'description': 'This is a test incident',
    'severity': 'medium'
}
response = requests.post('http://localhost:3001/api/incidents', headers=headers, json=new_incident)
created_incident = response.json()
```

### JavaScript Example

```javascript
// Get incidents
fetch('http://localhost:3001/api/incidents', {
  headers: {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data));

// Create new incident
const newIncident = {
  title: 'Test Incident',
  description: 'This is a test incident',
  severity: 'medium'
};

fetch('http://localhost:3001/api/incidents', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer your-jwt-token',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(newIncident)
})
.then(response => response.json())
.then(data => console.log(data));
```