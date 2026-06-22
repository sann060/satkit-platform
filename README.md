# SatKit Telemetry Dashboard

A real-time Satellite Ground Control Interface and Telemetry Dashboard designed for the SpacePoint SatKit CubeSat ecosystem. 

---

## 🛠️ Technical Stack & Frameworks

### Frontend Terminal
* **React.js (v18+)** - Single Page Core Interface
* **Chart.js / Recharts** - Dynamic SVG Telemetry Graphs
* **Three.js / WebGL** - 3D CubeSat Structural Attitude Visualizer

### Backend Engine
* **Spring Boot (v3.x)** - Rest API Data Ingestion Layer
* **Spring Web** - Real-Time Telemetry Streaming Bus
* **Jackson / ObjectMapper** - Automated JSON Deserialization Engine

### Hardware Firmware
* **Arduino C++** - Low-Level Embedded Architecture
* **ArduinoJson (v7.x)** - Optimized Embedded JSON Serialization

### Database Architecture
* **MariaDB 11.2 / MySQL** - Relational Data Storage Engine

---

## 📋 System Prerequisites & Libraries

### 1. Host Machine Software
* **Java Development Kit (JDK) 17 or higher**
* **Node.js (v18.x or higher) & npm**
* **MySQL Server (v11.2+)**
* **Arduino IDE (v2.x+)**

### 2. Microcontroller Core Dependencies
Before uploading firmware sketches via the Arduino IDE, open the **Library Manager** (`Ctrl+Shift+I`) and install:
* **ArduinoJson** by Benoît Blanchon (Ensure version 7 compatibility)

---

**⚙️ Environment Configurations**
**Backend Configuration (src/main/resources/application.properties)**

    spring.application.name=Satkit_backend
    spring.datasource.url=jdbc:mysql://localhost:3307/satkit_db?createDatabaseIfNotExist=true
    spring.datasource.username=root
    spring.datasource.password=YOUR PASSWORD
    spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

    spring.jpa.hibernate.ddl-auto=update
    spring.jpa.show-sql=true
    spring.jpa.properties.hibernate.format_sql=true

    spring.jackson.serialization.fail-on-empty-beans=false

    server.address=0.0.0.0
    server.port=8080

**Frontend Network Binding Configuration**
Locate your layout index file mapping the orientation component. Ensure the target cross-origin embedded resource frame points directly to your computer's designated Hotspot IPv4 interface instead of localhost:

    //In \src\components\SatelliteView.jsx
    // Replace 10.175.x.x with the IPv4 address provided by your active network adapter interface
    <iframe src="http://10.175.x.x:3000/dynamic-model/>

**🚀 Execution & Initialization Pipeline**
Step 1: Open the MySQL command line and run: `CREATE DATABASE satkit_db;`

Step 2: Boot Backend Web Server
Navigate to the project root java folder and execute through Maven:
./mvnw spring-boot:run

Step 3: Run Frontend Framework UI
Open an isolated command shell within your react repository folder and trigger:

npm install
npm start

Step 4: Compile & Flash the Hardware Client.
Open the below code .ino tracking sketch in the Arduino IDE.

    #include <WiFi.h>
    #include <HTTPClient.h>
    #include <ArduinoJson.h>

    // --- Configuration ---
    const char* ssid     = "Your wifi name";
    const char* password = "Your wifi password";

    // Replace with your computer's actual local IPv4 Address (Do not use localhost/127.0.0.1)
    // Run 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux) in terminal to find your machine's IP
    const char* serverUrl = "http://10.175.x.x:8080/api/telemetry/hardware-upload"; 

    unsigned long lastTime = 0;
    unsigned long timerDelay = 2000; // Send telemetry every 2 seconds

    void setup() {
    Serial.begin(115200);
    
    // Connect to local Wi-Fi router
    WiFi.begin(ssid, password);
    Serial.print("Connecting to Wi-Fi");
    while(WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("");
    Serial.print("Connected! IP Address: ");
    Serial.println(WiFi.localIP());
    }

    void loop() {
    // Send telemetry update at specified intervals
    if ((millis() - lastTime) > timerDelay) {
        if(WiFi.status() == WL_CONNECTED) {
        
        HTTPClient http;
        http.begin(serverUrl);
        http.addHeader("Content-Type", "application/json");

        // 1. Read real hardware pins (Mocking values here for basic reference)
        float physicalVoltage = 3.82 + (sin(millis() / 5000.0) * 0.05); 
        float physicalCurrent = 0.45; 
        int physicalBatteryPct = 94;
        float payloadTemp = 28.5;

        // 2. Build the JSON Object payload matching your Java Jackson names
        JsonDocument doc;
        doc["battery_voltage"]   = physicalVoltage;
        doc["current"]           = physicalCurrent;
        doc["battery_percentage"] = physicalBatteryPct;
        doc["temperature"]       = payloadTemp;
        
        // Dynamic simulated ADCS values from ESP32 internal processors
        doc["imu_x"] = 0.05;
        doc["imu_y"] = -0.02;
        doc["imu_z"] = 0.97;
        doc["reaction_wheel_speed"] = 1450.0;
        doc["signal_strength"] = WiFi.RSSI(); // Read true local Wi-Fi RSSI signal strength!

        String requestBody;
        serializeJson(doc, requestBody);

        // 3. Post to Spring Boot server
        int httpResponseCode = http.POST(requestBody);
        
        if (httpResponseCode > 0) {
            Serial.print("Telemetry Sent! Response code: ");
            Serial.println(httpResponseCode);
            String payload = http.getString();
            Serial.println(payload); // Should read: "Physical stream overriding simulation."
        } else {
            Serial.print("Error sending POST request: ");
            Serial.println(httpResponseCode);
        }
        
        http.end();
        } else {
        Serial.println("Wi-Fi Disconnected");
        }
        lastTime = millis();
    }
    }


Attach the ESP32 via USB and deploy the binary frame.


**⚠️ Critical Local Networking Bypass Rules**
If your physical microcontroller registers successful Wi-Fi connections but drops streams with an Error sending POST request: -1 payload cycle, run the following host-machine overrides:

A. Network Profile Re-Classification
By default, Windows labels incoming mobile access point paths as untrusted "Public" domains, immediately dropping custom device requests.

Select the Wi-Fi Icon located on your taskbar tray interface.

Click the Properties link context item beneath your current hotspot selection.

Toggle the active network classification environment from Public to Private.

B. Dynamic Firewall Exception Management
If administrative security software layers prevent data packets from reaching the port runtime environment, open PowerShell as an Administrator and clear the inbound pipeline directly:

PowerShell
New-NetFirewallRule -DisplayName "SatKit Dashboard Fix" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8080
Restart the microcontroller via the on-board EN/RST system clear button. The tracking console will register a standard Response code: 200 feedback sequence and echo Physical stream overriding simulation., confirming hardware tracking synchronization.
