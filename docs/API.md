# Automate Home — Complete API Reference

Base URL: `http://localhost:5000/api` (development)

All authenticated routes require: `Authorization: Bearer <token>`

---

## 🔐 Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Create account → returns token + appKey + appSecret |
| POST | `/auth/login` | ❌ | Login → returns token + appKey + appSecret |
| GET | `/auth/profile` | ✅ | Get current user profile |
| POST | `/auth/forgot-password` | ❌ | Request password reset token |
| POST | `/auth/reset-password` | ❌ | Reset password using token |
| PUT | `/auth/change-password` | ✅ | Change password (requires current password) |

### POST /auth/register
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```
**Response (201)**:
```json
{
  "_id": "...",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "appKey": "sk_live_abc123...",
  "appSecret": "sec_xyz789...",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### POST /auth/login
```json
{ "email": "john@example.com", "password": "securepassword123" }
```

---

## 📱 Devices (`/api/devices`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/devices` | ✅ | Get all user's devices |
| POST | `/devices` | ✅ | Register new device |
| PUT | `/devices/:id` | ✅ | Update device (name, room, firmware) |
| DELETE | `/devices/:id` | ✅ | Delete device |

### POST /devices — Create Device
```json
{
  "name": "Living Room Light",
  "type": "light",
  "roomId": "optional-room-id"
}
```
**Device types**: `light`, `fan`, `switch`, `plug`, `sensor`

**Response (201)** — includes generated credentials:
```json
{
  "_id": "...",
  "deviceId": "a1b2c3d4...",
  "deviceSecret": "e5f6g7h8...",
  "mqttTopics": {
    "command": "home/{appKey}/{deviceId}/command",
    "status": "home/{appKey}/{deviceId}/status",
    "heartbeat": "home/{appKey}/{deviceId}/heartbeat",
    "logs": "home/{appKey}/{deviceId}/logs"
  }
}
```

---

## 🏠 Rooms (`/api/rooms`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/rooms` | ✅ | Get all rooms |
| POST | `/rooms` | ✅ | Create room |
| PUT | `/rooms/:id` | ✅ | Update room |
| DELETE | `/rooms/:id` | ✅ | Delete room |

### POST /rooms
```json
{ "name": "Living Room", "icon": "House", "color": "#45a29e", "floor": 1 }
```

---

## 🤖 Automations (`/api/automations`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/automations` | ✅ | Get all automations |
| POST | `/automations` | ✅ | Create automation |
| PUT | `/automations/:id` | ✅ | Update automation |
| DELETE | `/automations/:id` | ✅ | Delete automation |
| POST | `/automations/:id/trigger` | ✅ | Manually trigger automation |

### POST /automations
```json
{
  "name": "Morning Routine",
  "enabled": true,
  "trigger": {
    "type": "time",
    "time": "07:00",
    "days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
  },
  "actions": [
    { "deviceId": "abc123", "command": "ON", "delay": 0 },
    { "deviceId": "def456", "command": "ON", "delay": 30 }
  ]
}
```
**Trigger types**: `time`, `device_state`, `manual`, `location`, `sunrise`, `sunset`  
**Commands**: `ON`, `OFF`, `TOGGLE`

---

## 🎬 Scenes (`/api/scenes`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/scenes` | ✅ | Get all scenes |
| POST | `/scenes` | ✅ | Create scene |
| PUT | `/scenes/:id` | ✅ | Update scene |
| DELETE | `/scenes/:id` | ✅ | Delete scene |
| POST | `/scenes/:id/activate` | ✅ | Activate scene (triggers MQTT commands) |

---

## 📋 Activity Logs (`/api/logs`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/logs` | ✅ | Get logs (with pagination + filter) |
| DELETE | `/logs` | ✅ | Clear all user logs |

### Query Params for GET /logs
- `?type=command` — Filter by log type
- `?deviceId=abc123` — Filter by device
- `?page=1&limit=50` — Pagination

**Log types**: `command`, `status`, `heartbeat`, `automation`, `scene`, `voice`, `system`, `error`

---

## 🛡️ Admin (`/api/admin`) — Requires admin role

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/stats` | ✅ Admin | Platform statistics |
| GET | `/admin/users` | ✅ Admin | All users |
| DELETE | `/admin/users/:id` | ✅ Admin | Delete user + their devices |
| GET | `/admin/devices` | ✅ Admin | All devices platform-wide |
| GET | `/admin/logs` | ✅ Admin | Recent system logs |

---

## 🔌 MQTT Topics

```
home/{appKey}/{deviceId}/command    ← Send commands TO device
home/{appKey}/{deviceId}/status     ← Device reports state (ON/OFF)
home/{appKey}/{deviceId}/heartbeat  ← Device sends every 30s
home/{appKey}/{deviceId}/logs       ← Device logs
```

### Command Payload Examples
```json
// Single relay
{"relay": 0, "state": "ON"}

// All relays
{"relay": "all", "state": "OFF"}

// Simple string (relay 0 only)
"ON"
"OFF"
"TOGGLE"
```

### Status Payload (device → server)
```json
{"relay": 0, "state": "ON", "deviceId": "abc123"}
```

### Heartbeat Payload (device → server)
```json
{"deviceId": "abc123", "ip": "192.168.1.50", "rssi": -65, "uptime": 3600}
```

---

## ⚡ WebSocket (`ws://localhost:5000/ws`)

### Frontend → Backend (send command)
```json
{
  "action": "command",
  "deviceId": "abc123",
  "appKey": "sk_live_xxx",
  "payload": "ON"
}
```

### Backend → Frontend (device update)
```json
{
  "type": "device_status",
  "deviceId": "abc123",
  "state": true
}
```

---

## 🚦 Rate Limits

| Endpoint group | Limit |
|---------------|-------|
| `/api/auth/*` | 20 req / 15 min |
| All other routes | 100 req / 15 min |

---

## 🔒 Security Headers
- `Helmet.js` — XSS, HSTS, Content-Security-Policy
- `CORS` — Restricted to `FRONTEND_URL`
- JWT — HS256, 7 day expiry
- bcrypt — 10 salt rounds
- MQTT auth — Device ID + Device Secret
