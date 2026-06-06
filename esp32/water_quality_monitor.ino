#define PH_PIN 34  // ESP32 ADC pin (use GPIO 34, 35, 36, 39 etc.)
#define ONE_WIRE_BUS 4   // DS18B20 data pin
#define TURBIDITY_PIN 35

#include <OneWire.h>
#include <DallasTemperature.h>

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
  float tempC = sensors.getTempCByIndex(0);

  Serial.print("Water Temperature: ");
  Serial.print(tempC);
  Serial.println(" °C");
  int turbidityValue = analogRead(TURBIDITY_PIN);

  Serial.print("Turbidity Raw Value: ");
  Serial.println(turbidityValue);
  // Read voltage with median filtering
  float voltage = readVoltageWithFilter();
  
  // Calculate calibrated pH
  float phValue = calculatePH(voltage);

  // Print results
  Serial.print(voltage, 3);
  Serial.print(" V\t\t");
  Serial.print(phValue, 2);
  
  // Add interpretation
  if (phValue < 4) {
    Serial.print("\t(Very Acidic)");
    if (phValue < 3) Serial.print(" - Like Fizz/Coke");
  }
  else if (phValue < 7) {
    Serial.print("\t(Acidic)");
    if (phValue > 4 && phValue < 5) Serial.print(" - Like Curd");
    else if (phValue > 6 && phValue < 7) Serial.print(" - Like RO Water");
  }
  else if (phValue > 7) {
    Serial.print("\t(Alkaline)");
    if (phValue > 9) Serial.print(" - Like Soap Water");
    else if (phValue > 8 && phValue < 9) Serial.print(" - Like Soap Oil Mix");
  }
  else {
    Serial.print("\t(Neutral)");
  }
  
  Serial.println();

  delay(1000);  // Read every second
}
