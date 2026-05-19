/*
 * Automate Home — ESP8266 NodeMCU Multi-Relay MQTT Client
 * Supports: 1, 2, 4, or 8 relay modules
 * 
 * Libraries required (install via Arduino Library Manager):
 *   - PubSubClient (by Nick O'Leary)
 *   - ArduinoJson (by Benoit Blanchon)
 *   - ESP8266WiFi (built-in with ESP8266 board package)
 *
 * Board: NodeMCU 1.0 (ESP-12E Module)
 */

#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// ============================================================
// CONFIGURATION — Fill in your credentials from the dashboard
// ============================================================

const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

const char* MQTT_BROKER   = "YOUR_SERVER_IP_OR_DOMAIN";  // e.g. "192.168.1.100" or "mqtt.yourdomain.com"
const int   MQTT_PORT     = 1883;
const char* DEVICE_ID     = "YOUR_DEVICE_ID";            // From dashboard
const char* DEVICE_SECRET = "YOUR_DEVICE_SECRET";        // From dashboard (used as MQTT password)
const char* APP_KEY       = "YOUR_APP_KEY";              // sk_live_xxxxx (used as MQTT username)

// ============================================================
// RELAY CONFIGURATION — Change NUM_RELAYS to 1, 2, 4, or 8
// ============================================================

#define NUM_RELAYS 4  // Change to 1, 2, 4, or 8

// GPIO pins for relays (Active LOW = relay ON when GPIO is LOW)
const int RELAY_PINS[8] = {
  D1,   // Relay 1 — GPIO5
  D2,   // Relay 2 — GPIO4
  D5,   // Relay 3 — GPIO14
  D6,   // Relay 4 — GPIO12
  D7,   // Relay 5 — GPIO13
  D8,   // Relay 6 — GPIO15
  D3,   // Relay 7 — GPIO0
  D4,   // Relay 8 — GPIO2
};

// ============================================================
// MQTT TOPICS (auto-generated, do not change format)
// ============================================================

String commandTopic;
String statusTopic;
String heartbeatTopic;
String logsTopic;

// ============================================================
// STATE
// ============================================================

bool relayStates[8] = {false, false, false, false, false, false, false, false};
WiFiClient espClient;
PubSubClient client(espClient);
unsigned long lastHeartbeat = 0;
const long HEARTBEAT_INTERVAL = 30000; // 30 seconds

// ============================================================
// SETUP
// ============================================================

void setup() {
  Serial.begin(115200);
  Serial.println("\n🏠 Automate Home — ESP8266 Firmware Starting...");

  // Initialize relay pins
  for (int i = 0; i < NUM_RELAYS; i++) {
    pinMode(RELAY_PINS[i], OUTPUT);
    digitalWrite(RELAY_PINS[i], HIGH); // Active LOW — HIGH = OFF
  }

  // Build MQTT topics
  commandTopic   = "home/" + String(APP_KEY) + "/" + String(DEVICE_ID) + "/command";
  statusTopic    = "home/" + String(APP_KEY) + "/" + String(DEVICE_ID) + "/status";
  heartbeatTopic = "home/" + String(APP_KEY) + "/" + String(DEVICE_ID) + "/heartbeat";
  logsTopic      = "home/" + String(APP_KEY) + "/" + String(DEVICE_ID) + "/logs";

  connectWiFi();
  client.setServer(MQTT_BROKER, MQTT_PORT);
  client.setCallback(onMqttMessage);
  connectMQTT();
}

// ============================================================
// MAIN LOOP
// ============================================================

void loop() {
  if (!client.connected()) {
    connectMQTT();
  }
  client.loop();

  // Send heartbeat every 30 seconds
  unsigned long now = millis();
  if (now - lastHeartbeat > HEARTBEAT_INTERVAL) {
    lastHeartbeat = now;
    sendHeartbeat();
  }
}

// ============================================================
// WIFI CONNECTION
// ============================================================

void connectWiFi() {
  Serial.print("📶 Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
    attempts++;
    if (attempts > 40) {
      Serial.println("\n❌ WiFi failed. Restarting...");
      ESP.restart();
    }
  }

  Serial.println("\n✅ WiFi Connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

// ============================================================
// MQTT CONNECTION WITH RECONNECT
// ============================================================

void connectMQTT() {
  int attempts = 0;
  while (!client.connected()) {
    Serial.print("🔌 Connecting to MQTT broker...");
    String clientId = "esp8266-" + String(DEVICE_ID);

    // Authenticate with Device ID and Device Secret
    if (client.connect(clientId.c_str(), APP_KEY, DEVICE_SECRET)) {
      Serial.println(" ✅ Connected!");

      // Subscribe to command topic
      client.subscribe(commandTopic.c_str());
      Serial.print("📬 Subscribed to: ");
      Serial.println(commandTopic);

      // Publish connected status
      publishLog("Device connected to broker");
      sendHeartbeat();

    } else {
      Serial.print(" ❌ Failed, rc=");
      Serial.print(client.state());
      Serial.println(" — Retry in 5s");
      delay(5000);
      attempts++;
      if (attempts > 10) {
        Serial.println("Too many MQTT failures. Restarting...");
        ESP.restart();
      }
    }
  }
}

// ============================================================
// MQTT MESSAGE HANDLER
// ============================================================

void onMqttMessage(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.print("📩 MQTT [");
  Serial.print(topic);
  Serial.print("]: ");
  Serial.println(message);

  // Parse JSON command
  // Expected format:
  // {"relay":0,"state":"ON"}           → single relay
  // {"relay":"all","state":"OFF"}      → all relays
  // or simple: "ON" / "OFF"            → relay 0 (1-relay mode)

  StaticJsonDocument<128> doc;
  DeserializationError error = deserializeJson(doc, message);

  if (!error) {
    // JSON command
    int relayIndex = doc["relay"] | 0;
    const char* state = doc["state"] | "OFF";
    bool isAll = doc["relay"].is<const char*>() && String(doc["relay"].as<const char*>()) == "all";

    if (isAll) {
      for (int i = 0; i < NUM_RELAYS; i++) {
        setRelay(i, String(state) == "ON");
      }
    } else if (relayIndex >= 0 && relayIndex < NUM_RELAYS) {
      setRelay(relayIndex, String(state) == "ON");
    }
  } else {
    // Simple string command for relay 0
    if (message == "ON") {
      setRelay(0, true);
    } else if (message == "OFF") {
      setRelay(0, false);
    } else if (message == "TOGGLE") {
      setRelay(0, !relayStates[0]);
    }
  }
}

// ============================================================
// RELAY CONTROL
// ============================================================

void setRelay(int index, bool state) {
  if (index < 0 || index >= NUM_RELAYS) return;
  
  relayStates[index] = state;
  digitalWrite(RELAY_PINS[index], state ? LOW : HIGH); // Active LOW

  Serial.print("💡 Relay ");
  Serial.print(index + 1);
  Serial.print(": ");
  Serial.println(state ? "ON" : "OFF");

  // Publish status update
  StaticJsonDocument<128> statusDoc;
  statusDoc["relay"] = index;
  statusDoc["state"] = state ? "ON" : "OFF";
  statusDoc["deviceId"] = DEVICE_ID;

  String statusJson;
  serializeJson(statusDoc, statusJson);
  client.publish(statusTopic.c_str(), statusJson.c_str(), true);
}

// ============================================================
// HEARTBEAT
// ============================================================

void sendHeartbeat() {
  StaticJsonDocument<128> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["ip"] = WiFi.localIP().toString();
  doc["rssi"] = WiFi.RSSI();
  doc["uptime"] = millis() / 1000;

  String hbJson;
  serializeJson(doc, hbJson);
  client.publish(heartbeatTopic.c_str(), hbJson.c_str());
  Serial.println("💓 Heartbeat sent");
}

// ============================================================
// LOG
// ============================================================

void publishLog(const String& msg) {
  StaticJsonDocument<128> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["message"] = msg;
  String logJson;
  serializeJson(doc, logJson);
  client.publish(logsTopic.c_str(), logJson.c_str());
}
