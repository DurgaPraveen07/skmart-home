const mqtt = require('mqtt');

// Connect to the local MQTT broker from docker-compose
const client = mqtt.connect('mqtt://localhost:1883');

const deviceId = 'ESP32_001';

client.on('connect', () => {
  console.log(`Simulator connected to MQTT as ${deviceId}`);
  
  // Send heartbeat every 10 seconds
  setInterval(() => {
    client.publish(`smarthome/${deviceId}/status`, JSON.stringify({
      isOnline: true,
      lastSeen: new Date().toISOString()
    }));
  }, 10000);

  // Subscribe to command topic
  client.subscribe(`smarthome/${deviceId}/command`, (err) => {
    if (!err) {
      console.log(`Subscribed to commands for ${deviceId}`);
    }
  });
});

client.on('message', (topic, message) => {
  console.log(`Received command on ${topic}:`, message.toString());
  
  try {
    const data = JSON.parse(message.toString());
    
    // Simulate changing state
    console.log(`Simulating device state change to: ${data.state ? 'ON' : 'OFF'}`);
    
    // Send back status update to acknowledge command
    setTimeout(() => {
      client.publish(`smarthome/${deviceId}/status`, JSON.stringify({
        state: data.state
      }));
    }, 500);
    
  } catch (e) {
    console.error('Failed to parse command message');
  }
});
