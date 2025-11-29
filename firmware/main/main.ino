#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <math.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// OLED display dimensions
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_ADDR 0x3C

// DS18B20 pin
#define ONE_WIRE_BUS PB6

// MQ135 setup
#define MQ135_PIN A0
#define RL 10.0f
#define CLEAN_AIR_RATIO 9.83f
float Ro = 0.0f;

// GP2Y1010AU0F setup
#define DUST_MEASURE_PIN A1
#define DUST_LED_POWER PA2
int samplingTime = 200;
int deltaTime = 40;
int sleepTime = 9860;

// DS18B20 setup
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

// I2C2 for OLED (PB11 = SDA, PB10 = SCL)
TwoWire Wire2(PB11, PB10);
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire2, -1);

// ------------------ SETUP ------------------
void setup() {
  Serial.begin(115200);
  delay(1000);

  Wire2.begin();
  Wire2.setClock(400000);
  delay(100);

  if (!initDisplay()) {
    Serial.println("OLED init failed.");
  }

  sensors.begin();
  Wire.begin();
  pinMode(DUST_LED_POWER, OUTPUT);

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.println("Calibrating MQ135...");
  display.display();
  delay(3000);

  Ro = calibrateRo(50, 200);

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("Ro: ");
  display.print(Ro, 2);
  display.println(" kOhm");
  display.display();
  delay(1500);
}

// ------------------ LOOP ------------------
void loop() {
  // Temperature
  sensors.requestTemperatures();
  float tempC = sensors.getTempCByIndex(0);

  // MQ135
  uint16_t mq135_adc_raw = analogRead(MQ135_PIN);
  float Vadc_mq135 = (mq135_adc_raw * 3.3f) / 4095.0f;
  float Vsensor_mq135 = Vadc_mq135 * 2;
  float Rs = ((5.0f - Vsensor_mq135) / Vsensor_mq135) * RL;
  float ratio = Rs / Ro;
  float ppm = 110.47f * powf(ratio, -2.862f);
  float ppm_corrected = ppm * 3.0f; // correction factor

  // Dust sensor
  digitalWrite(DUST_LED_POWER, LOW);
  delayMicroseconds(samplingTime);
  float voMeasured = analogRead(DUST_MEASURE_PIN) * (3.3f / 4095.0f);
  delayMicroseconds(deltaTime);
  digitalWrite(DUST_LED_POWER, HIGH);
  delayMicroseconds(sleepTime);
  float calcVoltage = voMeasured;
  float dustDensity = 170 * calcVoltage - 0.1f;
  if (dustDensity < 0) dustDensity = 0;

  // --- OLED Display ---
  display.clearDisplay();
  display.setCursor(0, 0);
  display.setTextSize(1);
  if (tempC == DEVICE_DISCONNECTED_C) {
    display.println("Temp: Error");
  } else {
    display.print("Temp: ");
    display.print(tempC, 1);
    display.println(" C");
  }
  display.print("CO2: ");
  display.print(ppm_corrected, 0);
  display.println(" ppm");
  display.print("Dust: ");
  display.print(dustDensity, 1);
  display.println(" ug/m3");
  display.display();

  // --- CSV SERIAL OUTPUT ---
  if (tempC != DEVICE_DISCONNECTED_C) {
    Serial.print(tempC, 2);
  } else {
    Serial.print(-999); // Error marker
  }
  Serial.print(",");
  Serial.print(ppm_corrected, 2);
  Serial.print(",");
  Serial.println(dustDensity, 2);

  delay(2000);
}

// ------------------ HELPERS ------------------
bool initDisplay() {
  for (int i = 0; i < 3; i++) {
    if (display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
      Serial.println("OLED init OK");
      return true;
    }
    Serial.print("Retry OLED ");
    Serial.println(i + 1);
    delay(500);
  }
  return false;
}

float calibrateRo(int samples, int delay_ms) {
  float Rs_sum = 0;
  for (int i = 0; i < samples; i++) {
    uint16_t adc_raw = analogRead(MQ135_PIN);
    float Vadc = (adc_raw * 3.3f) / 4095.0f;
    float Vsensor = Vadc * 2;
    float Rs = ((5.0f - Vsensor) / Vsensor) * RL;
    Rs_sum += Rs;
    delay(delay_ms);
  }
  return Rs_sum / samples;
}
