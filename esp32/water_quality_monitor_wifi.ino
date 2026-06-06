#include <WiFi.h>
#include <HTTPClient.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// --- WiFi & Server Setup ---
const char* ssid = "123123123";
const char* password = "123123123";
// This is your laptop's correct IP address running the Node backend!
const char* serverUrl = "http://10.99.241.126:5000/api/sensors"; 

// --- Pin Definitions ---
#define PH_PIN 34         // ESP32 ADC pin for pH sensor
#define ONE_WIRE_BUS 4    // DS18B20 data pin for Temperature sensor
#define TURBIDITY_PIN 35  // ESP32 ADC pin for Turbidity sensor

// --- Calibration Settings (from your new code) ---
float neutralVoltage = 2.50;   // Voltage at pH 7
float slope = 0.177;           // Voltage change per pH unit

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

// Moving average filter variables
const int numReadings = 10;
float readings[numReadings];
int readIndex = 0;
float total = 0;
float average = 0;

// Global variables to store current readings
float currentVoltage = 0;
float currentPH = 0;
float currentTemp = 0;
int currentTurbidity = 0;

// Variables to keep track of POST HTTP timing
unsigned long lastTime = 0;
unsigned long timerDelay = 5000; // Send data every 5 seconds for fast updates!

float readVoltageWithFilter() {
  int buffer[10];
  int temp;

  for (int i = 0; i < 10; i++) {
    buffer[i] = analogRead(PH_PIN);
    delay(20);
  }

  for (int i = 0; i < 9; i++) {
    for (int j = i + 1; j < 10; j++) {
      if (buffer[i] > buffer[j]) {
        temp = buffer[i];
        buffer[i] = buffer[j];
        buffer[j] = temp;
      }
    }
  }

  float avg = 0;
  for (int i = 2; i < 8; i++) {
    avg += buffer[i];
  }
  avg = avg / 6;

  return avg * (3.3 / 4095.0);
}

float calculatePH(float voltage) {
  float ph = 7 + ((neutralVoltage - voltage) / slope);
  
  total = total - readings[readIndex];
  readings[readIndex] = ph;
  total = total + readings[readIndex];
  readIndex = (readIndex + 1) % numReadings;
  average = total / numReadings;
  
  return average;
}

void setup() {
  Serial.begin(115200);
  sensors.begin();
  
  analogReadResolution(12);  
  analogSetWidth(12);
  
  for (int i = 0; i < numReadings; i++) {
    readings[i] = 0;
  }
  
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(".");
  }

  Serial.println("\nConnected!");
  Serial.print("ESP32 IP Address: ");
  Serial.println(WiFi.localIP());

  Serial.println("=================================");
  Serial.println("ESP32 Water Quality Unit Setup");
  Serial.println("Sending data to Node Server at:");
  Serial.println(serverUrl);
  Serial.println("=================================");
}

void loop() {
  // 1. Read sensors
  sensors.requestTemperatures();
  currentTemp = sensors.getTempCByIndex(0);
  currentTurbidity = analogRead(TURBIDITY_PIN);
  currentVoltage = readVoltageWithFilter();
  currentPH = calculatePH(currentVoltage);

  // 2. Send over HTTP to your React App backend BEFORE delays or prints
  if ((millis() - lastTime) > timerDelay) {
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");

      // Approximate turbidity NTU mapping to 0-100 scale for React dashboard visualization
      float scaledTurbidity = map(currentTurbidity, 0, 4095, 100, 0); 
      if (scaledTurbidity < 0) scaledTurbidity = 0;

      String jsonPayload = "{";
      jsonPayload += "\"ph\":" + String(currentPH, 2) + ",";
      jsonPayload += "\"turbidity\":" + String(scaledTurbidity, 2) + ",";
      jsonPayload += "\"temperature\":" + String(currentTemp, 2);
      jsonPayload += "}";

      int httpResponseCode = http.POST(jsonPayload);
      
      if (httpResponseCode > 0) {
        Serial.print("\n>>> DATA SENT TO REACT APP! Server Response: ");
        Serial.println(httpResponseCode);
      } else {
        Serial.print("\n!!! FAILED TO CONNECT TO LAPTOP. Error: ");
        Serial.println(httpResponseCode);
        Serial.println("!!! If error is -1, turn Windows Firewall OFF for Private Networks.");
      }
      http.end();
    } else {
      Serial.println("\n!!! WiFi Disconnected!");
    }
    lastTime = millis();
  }

  // 3. Serial Monitor Output & Interpretation (From your new code)
  Serial.println("\n--- Current Reading ---");
  Serial.print("Temp: "); Serial.print(currentTemp); Serial.println(" C");
  Serial.print("Turbidity Raw: "); Serial.print(currentTurbidity); Serial.println(" (0 is clear, 4095 is dirty)");
  Serial.print("pH Voltage: "); Serial.print(currentVoltage, 3); Serial.print(" V -> pH: "); Serial.print(currentPH, 2);
  
  if (currentPH < 4) {
    Serial.print(" (Very Acidic)");
    if (currentPH < 3) Serial.print(" - Like Fizz/Coke");
  } else if (currentPH < 7) {
    Serial.print(" (Acidic)");
    if (currentPH > 4 && currentPH < 5) Serial.print(" - Like Curd");
    else if (currentPH > 6 && currentPH < 7) Serial.print(" - Like RO Water");
  } else if (currentPH > 7) {
    Serial.print(" (Alkaline)");
    if (currentPH > 9) Serial.print(" - Like Soap Water");
    else if (currentPH > 8 && currentPH < 9) Serial.print(" - Like Soap Oil Mix");
  } else {
    Serial.print(" (Neutral)");
  }
  Serial.println();
  
  delay(1000); // Reading loop delay
}
