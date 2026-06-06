#define PH_PIN 34  // ESP32 ADC pin (use GPIO 34, 35, 36, 39 etc.)
#define ONE_WIRE_BUS 4   // DS18B20 data pin
#define TURBIDITY_PIN 35

#include <OneWire.h>
#include <DallasTemperature.h>
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h> // Added HTTPClient for POST requests

// WiFi credentials - UPDATE THESE
const char* ssid = "123123123";
const char* password = "123123123";
const char* serverUrl = "http://10.99.241.126:5000/api/sensors"; // Your laptop's backend


// Create web server on port 80
WebServer server(80);

// CALIBRATION VALUES - Updated based on your data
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
unsigned long timerDelay = 5000; // Send data every 5 seconds

float readVoltageWithFilter() {
  int buffer[10];
  int temp;

  // Read 10 samples
  for (int i = 0; i < 10; i++) {
    buffer[i] = analogRead(PH_PIN);
    delay(20);
  }

  // Sort values for median filtering
  for (int i = 0; i < 9; i++) {
    for (int j = i + 1; j < 10; j++) {
      if (buffer[i] > buffer[j]) {
        temp = buffer[i];
        buffer[i] = buffer[j];
        buffer[j] = temp;
      }
    }
  }

  // Average the middle 6 values (ignore 2 lowest and 2 highest)
  float avg = 0;
  for (int i = 2; i < 8; i++) {
    avg += buffer[i];
  }
  avg = avg / 6;

  // Convert to voltage (ESP32: 12-bit ADC, 0-4095, 3.3V reference)
  return avg * (3.3 / 4095.0);
}

void setup() {
  Serial.begin(115200);
  sensors.begin();
  Serial.println("Water Temperature Sensor Test");
  
  // Configure ADC
  analogReadResolution(12);  // ESP32 12-bit resolution
  analogSetWidth(12);
  
  // Initialize moving average array
  for (int i = 0; i < numReadings; i++) {
    readings[i] = 0;
  }
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Connected! IP address: ");
  Serial.println(WiFi.localIP());
  
  // Setup web server routes
  server.on("/", handleRoot);
  server.on("/data", handleData);
  server.on("/update", handleUpdate);
  
  server.begin();
  Serial.println("HTTP server started");
  
  Serial.println("=================================");
  Serial.println("ESP32 pH Sensor - Calibrated Version");
  Serial.println("Based on your test data:");
  Serial.println("- Fizz (pH 2.7): 3.26V");
  Serial.println("- Soap Water (pH 9.6): 2.04V");
  Serial.println("=================================");
  Serial.println("Voltage\t\tpH Value\tInterpretation");
  Serial.println("---------------------------------");
}

float calculatePH(float voltage) {
  // Calculate pH value with new calibration
  float ph = 7 + ((neutralVoltage - voltage) / slope);
  
  // Apply moving average for stability
  total = total - readings[readIndex];
  readings[readIndex] = ph;
  total = total + readings[readIndex];
  readIndex = (readIndex + 1) % numReadings;
  average = total / numReadings;
  
  return average;
}

void loop() {
  sensors.requestTemperatures();
  currentTemp = sensors.getTempCByIndex(0);

  Serial.print("Water Temperature: ");
  Serial.print(currentTemp);
  Serial.println(" °C");
  
  currentTurbidity = analogRead(TURBIDITY_PIN);
  Serial.print("Turbidity Raw Value: ");
  Serial.println(currentTurbidity);
  
  // Read voltage with median filtering
  currentVoltage = readVoltageWithFilter();
  
  // Calculate calibrated pH
  currentPH = calculatePH(currentVoltage);

  // Print results
  Serial.print(currentVoltage, 3);
  Serial.print(" V\t\t");
  Serial.print(currentPH, 2);
  
  // Add interpretation
  if (currentPH < 4) {
    Serial.print("\t(Very Acidic)");
    if (currentPH < 3) Serial.print(" - Like Fizz/Coke");
  }
  else if (currentPH < 7) {
    Serial.print("\t(Acidic)");
    if (currentPH > 4 && currentPH < 5) Serial.print(" - Like Curd");
    else if (currentPH > 6 && currentPH < 7) Serial.print(" - Like RO Water");
  }
  else if (currentPH > 7) {
    Serial.print("\t(Alkaline)");
    if (currentPH > 9) Serial.print(" - Like Soap Water");
    else if (currentPH > 8 && currentPH < 9) Serial.print(" - Like Soap Oil Mix");
  }
  else {
    Serial.print("\t(Neutral)");
  }
  
  Serial.println();
  
  // Handle web server requests (Local Host View)
  server.handleClient();

  // 2. Send over HTTP to your React App backend
  if ((millis() - lastTime) > timerDelay) {
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");

      // Approximate turbidity NTU mapping to 0-100 scale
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
      }
      http.end();
    }
    lastTime = millis();
  }

  delay(1000);  // Read every second
}

// Web page handler
void handleRoot() {
  String html = R"rawliteral(
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>ESP32 Water Quality Monitor</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            color: white;
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        
        .header p {
            font-size: 1.1em;
            opacity: 0.9;
        }
        
        .dashboard {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            transition: transform 0.3s ease;
        }
        
        .card:hover {
            transform: translateY(-5px);
        }
        
        .card h3 {
            color: #333;
            margin-bottom: 15px;
            font-size: 1.3em;
            border-left: 4px solid #667eea;
            padding-left: 12px;
        }
        
        .value {
            font-size: 2.5em;
            font-weight: bold;
            color: #667eea;
            margin: 15px 0;
        }
        
        .unit {
            font-size: 0.4em;
            color: #666;
        }
        
        .status {
            margin-top: 10px;
            padding: 8px;
            border-radius: 8px;
            font-weight: bold;
            text-align: center;
        }
        
        .status-acidic {
            background-color: #ffebee;
            color: #c62828;
        }
        
        .status-neutral {
            background-color: #e8f5e9;
            color: #2e7d32;
        }
        
        .status-alkaline {
            background-color: #e1f5fe;
            color: #0288d1;
        }
        
        .status-very-acidic {
            background-color: #b71c1c;
            color: white;
        }
        
        .calibration-section {
            background: white;
            border-radius: 15px;
            padding: 25px;
            margin-top: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        
        .calibration-section h3 {
            color: #333;
            margin-bottom: 20px;
            font-size: 1.3em;
        }
        
        .input-group {
            margin-bottom: 15px;
        }
        
        .input-group label {
            display: inline-block;
            width: 150px;
            font-weight: bold;
            color: #555;
        }
        
        .input-group input {
            padding: 8px 12px;
            border: 1px solid #ddd;
            border-radius: 5px;
            width: 200px;
            font-size: 1em;
        }
        
        button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 1em;
            margin-top: 10px;
            transition: opacity 0.3s;
        }
        
        button:hover {
            opacity: 0.9;
        }
        
        .update-status {
            margin-top: 10px;
            padding: 10px;
            border-radius: 5px;
            display: none;
        }
        
        .update-status.success {
            background-color: #d4edda;
            color: #155724;
            display: block;
        }
        
        .update-status.error {
            background-color: #f8d7da;
            color: #721c24;
            display: block;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        .updating {
            animation: pulse 0.5s ease;
        }
        
        @media (max-width: 768px) {
            .value {
                font-size: 2em;
            }
            .input-group label {
                width: 120px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💧 Water Quality Monitor</h1>
            <p>Real-time pH, Temperature & Turbidity Monitoring</p>
        </div>
        
        <div class="dashboard">
            <div class="card">
                <h3>📊 pH Level</h3>
                <div class="value" id="phValue">--<span class="unit"> pH</span></div>
                <div class="status" id="phStatus">Waiting for data...</div>
                <div style="margin-top: 10px; font-size: 0.9em; color: #666;">
                    <span id="phVoltage">--</span> V
                </div>
            </div>
            
            <div class="card">
                <h3>🌡️ Temperature</h3>
                <div class="value" id="tempValue">--<span class="unit"> °C</span></div>
                <div style="margin-top: 10px; font-size: 0.9em; color: #666;">
                    Water Temperature
                </div>
            </div>
            
            <div class="card">
                <h3>💧 Turbidity</h3>
                <div class="value" id="turbidityValue">--<span class="unit"></span></div>
                <div style="margin-top: 10px; font-size: 0.9em; color: #666;">
                    Raw Sensor Value
                </div>
            </div>
        </div>
        
        <div class="calibration-section">
            <h3>🔧 Calibration Settings</h3>
            <div class="input-group">
                <label>Neutral Voltage (pH 7):</label>
                <input type="number" id="neutralVoltage" step="0.01" value="2.50">
                <span>V</span>
            </div>
            <div class="input-group">
                <label>Slope (V/pH unit):</label>
                <input type="number" id="slope" step="0.001" value="0.177">
                <span>V/pH</span>
            </div>
            <button onclick="updateCalibration()">Update Calibration</button>
            <div id="updateStatus" class="update-status"></div>
        </div>
    </div>
    
    <script>
        function fetchData() {
            fetch('/data')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('phValue').innerHTML = data.ph.toFixed(2) + '<span class="unit"> pH</span>';
                    document.getElementById('phVoltage').innerHTML = data.voltage.toFixed(3);
                    document.getElementById('tempValue').innerHTML = data.temperature.toFixed(1) + '<span class="unit"> °C</span>';
                    document.getElementById('turbidityValue').innerHTML = data.turbidity;
                    
                    // Update pH status
                    const statusDiv = document.getElementById('phStatus');
                    if (data.ph < 3) {
                        statusDiv.innerHTML = '⚠️ Very Acidic (Extreme)';
                        statusDiv.className = 'status status-very-acidic';
                    } else if (data.ph < 4) {
                        statusDiv.innerHTML = '🔴 Very Acidic';
                        statusDiv.className = 'status status-acidic';
                    } else if (data.ph < 7) {
                        statusDiv.innerHTML = '🟠 Acidic';
                        statusDiv.className = 'status status-acidic';
                    } else if (data.ph == 7) {
                        statusDiv.innerHTML = '⚪ Neutral';
                        statusDiv.className = 'status status-neutral';
                    } else if (data.ph < 9) {
                        statusDiv.innerHTML = '🔵 Alkaline';
                        statusDiv.className = 'status status-alkaline';
                    } else {
                        statusDiv.innerHTML = '💜 Highly Alkaline';
                        statusDiv.className = 'status status-alkaline';
                    }
                })
                .catch(error => {
                    console.error('Error fetching data:', error);
                });
        }
        
        function updateCalibration() {
            const neutralVoltage = document.getElementById('neutralVoltage').value;
            const slope = document.getElementById('slope').value;
            const statusDiv = document.getElementById('updateStatus');
            
            statusDiv.className = 'update-status';
            statusDiv.style.display = 'none';
            
            fetch('/update?neutralVoltage=' + neutralVoltage + '&slope=' + slope)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        statusDiv.innerHTML = '✓ Calibration updated successfully!';
                        statusDiv.className = 'update-status success';
                        setTimeout(() => {
                            statusDiv.style.display = 'none';
                        }, 3000);
                    } else {
                        statusDiv.innerHTML = '✗ Failed to update calibration';
                        statusDiv.className = 'update-status error';
                    }
                    statusDiv.style.display = 'block';
                })
                .catch(error => {
                    statusDiv.innerHTML = '✗ Error updating calibration';
                    statusDiv.className = 'update-status error';
                    statusDiv.style.display = 'block';
                });
        }
        
        // Fetch data every second
        setInterval(fetchData, 1000);
        fetchData();
    </script>
</body>
</html>
)rawliteral";
  
  server.send(200, "text/html", html);
}

// JSON data handler
void handleData() {
  String json = "{";
  json += "\"ph\":" + String(currentPH, 2) + ",";
  json += "\"voltage\":" + String(currentVoltage, 3) + ",";
  json += "\"temperature\":" + String(currentTemp, 1) + ",";
  json += "\"turbidity\":" + String(currentTurbidity);
  json += "}";
  
  server.send(200, "application/json", json);
}

// Calibration update handler
void handleUpdate() {
  if (server.hasArg("neutralVoltage") && server.hasArg("slope")) {
    float newNeutralVoltage = server.arg("neutralVoltage").toFloat();
    float newSlope = server.arg("slope").toFloat();
    
    neutralVoltage = newNeutralVoltage;
    slope = newSlope;
    
    String response = "{\"success\":true}";
    server.send(200, "application/json", response);
  } else {
    String response = "{\"success\":false}";
    server.send(400, "application/json", response);
  }
}
