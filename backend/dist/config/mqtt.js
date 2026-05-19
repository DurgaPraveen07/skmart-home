"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mqtt_1 = __importDefault(require("mqtt"));
const ws_1 = __importDefault(require("ws"));
const Device_1 = __importDefault(require("../models/Device"));
const setupMQTT = (server) => {
    const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://mosquitto:1883';
    console.log(`Connecting to MQTT broker at ${brokerUrl}`);
    const mqttClient = mqtt_1.default.connect(brokerUrl);
    mqttClient.on('connect', () => {
        console.log('Connected to MQTT broker');
        // Subscribe to all home status and heartbeat topics
        mqttClient.subscribe('home/+/+/status', (err) => {
            if (err)
                console.error('MQTT subscribe error:', err);
        });
        mqttClient.subscribe('home/+/+/heartbeat', (err) => {
            if (err)
                console.error('MQTT subscribe error:', err);
        });
    });
    // WebSocket Server for Frontend realtime updates
    const wss = new ws_1.default.Server({ server, path: '/ws' });
    wss.on('connection', (ws) => {
        console.log('Frontend connected via WebSocket');
        ws.on('message', async (data) => {
            try {
                const msg = JSON.parse(data.toString());
                // Handle commands from Frontend via WS and route to MQTT
                if (msg.action === 'command' && msg.deviceId && msg.appKey) {
                    const commandTopic = `home/${msg.appKey}/${msg.deviceId}/command`;
                    mqttClient.publish(commandTopic, msg.payload);
                }
            }
            catch (e) {
                console.error('WS parsing error:', e);
            }
        });
        ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket initialized' }));
    });
    mqttClient.on('message', async (topic, message) => {
        const payloadStr = message.toString();
        console.log(`MQTT Received [${topic}]: ${payloadStr}`);
        // Parse topic: home/{appKey}/{deviceId}/{action}
        const parts = topic.split('/');
        if (parts.length >= 4 && parts[0] === 'home') {
            const appKey = parts[1];
            const deviceId = parts[2];
            const action = parts[3];
            try {
                if (action === 'status') {
                    // Update device status in MongoDB
                    const state = payloadStr === 'ON';
                    await Device_1.default.findOneAndUpdate({ deviceId }, {
                        'status.isOnline': true,
                        'status.state': state,
                        'status.lastSeen': new Date()
                    });
                    // Broadcast to connected WebSocket clients
                    wss.clients.forEach((client) => {
                        if (client.readyState === ws_1.default.OPEN) {
                            client.send(JSON.stringify({
                                type: 'device_status',
                                deviceId,
                                state
                            }));
                        }
                    });
                }
                else if (action === 'heartbeat') {
                    await Device_1.default.findOneAndUpdate({ deviceId }, {
                        'status.isOnline': true,
                        'status.lastSeen': new Date()
                    });
                }
            }
            catch (error) {
                console.error('Error updating device from MQTT:', error);
            }
        }
    });
    return { mqttClient, wss };
};
exports.default = setupMQTT;
