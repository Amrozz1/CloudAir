#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "DHT.h"

// Pin Definitions 
#define MQ2_IN   35
#define MQ2_OUT  33
#define MQ3_IN   32
#define MQ3_OUT  34
#define MQ135_IN 36
#define MQ135_OUT 39

#define DHT_PIN 25
#define DHT_TYPE DHT22

#define RELAY_PIN 27
#define BUZZER_PIN 26

//  Constants 
#define RLOAD 10000.0       // 10kΩ load resistor for MQ sensors
#define ADC_MAX 4095.0
#define VCC 3.3             // ESP32 analog reference voltage

DHT dht(DHT_PIN, DHT_TYPE);
LiquidCrystal_I2C lcd(0x27, 16, 2);

//  Buzzer Control 
unsigned long buzzerStart = 0;
bool buzzerState = false;
const unsigned long buzzerOnTime = 3000;   // 3 seconds
const unsigned long buzzerOffTime = 10000; // 10 seconds

//  Function to convert ADC to Voltage 
float adcToVoltage(int adcValue) {
  return (adcValue * VCC / ADC_MAX);
}

//  Function to calculate Rs 
float calcRs(float Vout) {
  return ((VCC - Vout) * RLOAD / Vout);
}

//  Function to calculate MQ-135 air quality category 
String mq135AirQuality(float adc) {
  if (adc < 1200) return "GOOD";
  else if (adc < 1700) return "MEDIUM";
  else return "BAD";
}

//  Function to check MQ-2 danger 
bool mq2Danger(float voltage) {
  return voltage > 1.5;
}

//  Function to check MQ-3 danger (Alcohol/Sugar/Sensor) 
bool mq3Danger(float voltage) {
  return voltage > 1.2; // adjust 
}

void setup() {
  Serial.begin(115200);
  
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  
  dht.begin();

  lcd.backlight();
  
  digitalWrite(RELAY_PIN, LOW); // Fans OFF initially
  digitalWrite(BUZZER_PIN, LOW); // Buzzer OFF initially
}

void loop() {
  //  Read Sensors 
  int mq2_adc = analogRead(MQ2_IN);
  int mq3_adc = analogRead(MQ3_IN);
  int mq135_adc = analogRead(MQ135_IN);

  float mq2_v = adcToVoltage(mq2_adc);
  float mq3_v = adcToVoltage(mq3_adc);
  float mq135_v = adcToVoltage(mq135_adc);

  float mq2_rs = calcRs(mq2_v);
  float mq3_rs = calcRs(mq3_v);
  float mq135_rs = calcRs(mq135_v);

  //  DHT Sensor 
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();

  //  Determine Air Quality 
  String airQuality = mq135AirQuality(mq135_adc);

  //  Fans Control 
  bool pollutionDetected = mq2Danger(mq2_v) || mq3Danger(mq3_v) || airQuality == "BAD";
  digitalWrite(RELAY_PIN, pollutionDetected ? HIGH : LOW); // Fans ON if pollution

  //  Buzzer Logic 
  unsigned long now = millis();
  if (pollutionDetected) {
    if (!buzzerState) {
      buzzerStart = now;
      buzzerState = true;
      digitalWrite(BUZZER_PIN, HIGH);
    } else if (now - buzzerStart >= buzzerOnTime) {
      digitalWrite(BUZZER_PIN, LOW);
      buzzerStart = now;
      buzzerState = false;
    }
  } else {
    digitalWrite(BUZZER_PIN, LOW);
    buzzerState = false;
  }

  //  LCD Display 
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Air:");
  lcd.print(airQuality);
  lcd.setCursor(0, 1);
  lcd.print("T:");
  lcd.print(temp, 1);
  lcd.print("C H:");
  lcd.print(hum, 1);
  lcd.print("%");
  delay(500);
}