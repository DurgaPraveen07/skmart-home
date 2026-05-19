"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = __importDefault(require("http"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const db_1 = __importDefault(require("./config/db"));
const mqtt_1 = __importDefault(require("./config/mqtt"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const device_routes_1 = __importDefault(require("./routes/device.routes"));
const room_routes_1 = __importDefault(require("./routes/room.routes"));
const automation_routes_1 = __importDefault(require("./routes/automation.routes"));
const scene_routes_1 = __importDefault(require("./routes/scene.routes"));
const log_routes_1 = __importDefault(require("./routes/log.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
// Security Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
// Global Rate Limiter — 100 requests per 15 min per IP
const globalLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
// Stricter limiter for auth routes
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { message: 'Too many login attempts, please try again in 15 minutes.' },
});
app.use(globalLimiter);
// API Routes
app.use('/api/auth', authLimiter, auth_routes_1.default);
app.use('/api/devices', device_routes_1.default);
app.use('/api/rooms', room_routes_1.default);
app.use('/api/automations', automation_routes_1.default);
app.use('/api/scenes', scene_routes_1.default);
app.use('/api/logs', log_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));
// Setup WebSockets/MQTT synchronization
(0, mqtt_1.default)(server);
// MongoDB connection
(0, db_1.default)();
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
