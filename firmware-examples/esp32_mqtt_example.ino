#include <WiFi.h>
#include <PubSubClient.h>

// WiFi Credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Platform Credentials (from Dashboard)
const char* APP_KEY = "sk_live_xxxxx";
const char* APP_SECRET = "sec_xxxxx";

// Device Credentials (from Dashboard)
const char* DEVICE_ID = "xxxxx";
const char* DEVICE_SECRET = "xxxxx";

// MQTT Broker Settings
const char* mqtt_server = "your-broker-url.com";
const int mqtt_port = 1883;

WiFiClient espClient;
PubSubClient client(espClient);

// MQTT Topics (derived)
String commandTopic = String("home/") + APP_KEY + "/" + DEVICE_ID + "/command";
String statusTopic = String("home/") + APP_KEY + "/" + DEVICE_ID + "/status";
String heartbeatTopic = String("home/") + APP_KEY + "/" + DEVICE_ID + "/heartbeat";

// Relay Pins
const int relay1 = 26;
const int relay2 = 27;

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi connected");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
}

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message arrived [");
  Serial.print(topic);
  Serial.print("] ");
  
  String message = "";
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);

  // Parse command
  if (String(topic) == commandTopic) {
    if (message == "ON") {
      digitalWrite(relay1, HIGH);
      client.publish(statusTopic.c_str(), "ON");
    } else if (message == "OFF") {
      digitalWrite(relay1, LOW);
      client.publish(statusTopic.c_str(), "OFF");
    }
  }
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    // Use DEVICE_ID as client ID, APP_KEY as username, DEVICE_SECRET as password
    if (client.connect(DEVICE_ID, APP_KEY, DEVICE_SECRET)) {
      Serial.println("connected");
      client.publish(statusTopic.c_str(), "ONLINE");
      client.subscribe(commandTopic.c_str());
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(relay1, OUTPUT);
  pinMode(relay2, OUTPUT);
  digitalWrite(relay1, LOW);
  digitalWrite(relay2, LOW);

  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  // Heartbeat every 30 seconds
  static unsigned long lastHeartbeat = 0;
  if (millis() - lastHeartbeat > 30000) {
    lastHeartbeat = millis();
    client.publish(heartbeatTopic.c_str(), "alive");
  }
}
