package com.satkit.satkit_backend.Service;

import com.satkit.satkit_backend.Model.Telemetry;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class TelemetrySimulationService {

    private Telemetry currentTelemetry = new Telemetry();
    private double timeTicker = 0;
    private boolean isSimulationActive = true;
    private int totalPacketsReceived = 142; // Starting seed value for packets
    private final Random random = new Random();

    public Telemetry getLatestTelemetry() {
        return currentTelemetry;
    }

    public void updateFromHardware(Telemetry hardwareData) {
        this.currentTelemetry = hardwareData;
        this.isSimulationActive = false;
    }

    @Scheduled(fixedRate = 2000)
    public void generateSpaceEnvironment() {
            if (!isSimulationActive) return;
            timeTicker += 0.05;

            // --- CDHS Data Handling ---
            if (random.nextBoolean()) {
                totalPacketsReceived += random.nextInt(3);
            }
            currentTelemetry.setPacketsReceived(totalPacketsReceived);

            // --- Orientation (ADCS Attitude Kinematics) ---
            currentTelemetry.setPitch(Math.sin(timeTicker) * 25.0);
            currentTelemetry.setRoll(Math.cos(timeTicker) * 15.0);

            // This safely extracts the Double object, handles the null fallback, and calculates the new yaw primitive
            Double currentYawObj = currentTelemetry.getYaw();
            double lastYaw = (currentYawObj != null) ? currentYawObj : 0.0;
            currentTelemetry.setYaw((lastYaw + 1.5) % 360.0);

            // --- EPS Power System (UPDATED BASED ON 3.7V LITHIUM DATASHEET SPEC) ---
            // Normal lithium cell parameters: Nominal 3.7V, Fully charged 4.2V, Depleted 3.5V
            currentTelemetry.setBatteryVoltage(3.7 + (Math.sin(timeTicker * 2) * 0.25));

            // Regulated system current capped nicely below the 1.0A power management limits
            currentTelemetry.setBatteryCurrent(0.25 + Math.max(0, Math.cos(timeTicker) * 0.35));

            currentTelemetry.setPanelTemp(25.0 + (Math.sin(timeTicker) * 10.0));
            currentTelemetry.setSystemTemp(32.4 + (Math.sin(timeTicker * 0.5) * 2.0));

            // Sync battery level tracking seamlessly with our 3.7V state fluctuations
            currentTelemetry.setBatteryPercentage((int) (88.0 + (Math.sin(timeTicker * 0.2) * 11.0)));
            currentTelemetry.setMissionTime(LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss")));

            // --- ADCS Attitude Control (MPU6050 Accelerometer mapping) ---
            currentTelemetry.setImuX(0.02 + (Math.sin(timeTicker * 3) * 0.05));
            currentTelemetry.setImuY(-0.01 + (Math.cos(timeTicker * 2) * 0.04));
            currentTelemetry.setImuZ(0.98 + (Math.sin(timeTicker) * 0.02)); // ~1G flat desk gravitational resting frame

            // Internal sub-motor speed profile
            currentTelemetry.setReactionWheelSpeed(1200.0 + (Math.sin(timeTicker) * 150.0));

            // --- COMMS & Payload ---
            currentTelemetry.setSignalStrength(-68.0 + (Math.sin(timeTicker * 0.5) * 7.0));
            currentTelemetry.setHumidity(42.0 + (Math.cos(timeTicker * 0.8) * 3.5));

            // Solar illumination flux reading (Lux)
            double rawLux = 500.0 + (Math.sin(timeTicker * 0.4) * 450.0);
            currentTelemetry.setLight(Math.max(5.0, rawLux));
        }

    public Map<String, Object> processTelecommand(String rawCommand) {
        Map<String, Object> response = new HashMap<>();
        String cleanInput = rawCommand.trim();
        String baseCmd = cleanInput.toUpperCase();

        String timestamp = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));
        response.put("timestamp", timestamp);
        response.put("success", true);

        if (baseCmd.equals("HELP")) {
            response.put("message", "[" + timestamp + "] AVAILABLE GROUND TELECOMMANDS: [DOWNLOAD_TM, UPDATE_BEACON, RESET_WDT, QUEUE_SCIENCE, COLLECT_SAMPLE, REBOOT_OBC]");
        } else if (baseCmd.equals("RESET_WDT")) {
            response.put("message", "[" + timestamp + "] OBC: WATCHDOG TIMER RESET SUCCESSFUL // COUNTER REGISTERS CLEAR [0x00]");
        } else if (baseCmd.equals("DOWNLOAD_TM")) {
            response.put("message", "[" + timestamp + "] TRX: SUB-ORBITAL LINK CONFIRMED. DOWNLOADING TELEMETRY PACKETS 0x001 THROUGH 0x14F...");
        } else if (baseCmd.startsWith("UPDATE_BEACON")) {
            // Simple parsing to capture parameters if provided, e.g., "UPDATE_BEACON 2m"
            String param = cleanInput.length() > 13 ? cleanInput.substring(13).trim() : "1m";
            response.put("message", "[" + timestamp + "] TRX: BEACON SCHEDULE RECONFIGURED. PERIOD: " + param + " | DATA STRING: \"SAT-KIT-MVP\"");
        } else if (baseCmd.startsWith("QUEUE_SCIENCE")) {
            // Simple parsing to capture time if specified, e.g., "QUEUE_SCIENCE 14:00"
            String timeParam = cleanInput.length() > 13 ? cleanInput.substring(13).trim() : "00:00";
            response.put("message", "[" + timestamp + "] OBC: AUTONOMOUS FLIGHT TASK ASSIGNED. MISSION TIMELINE LOGGED FOR STAMP [" + timeParam + "]");
        } else if (baseCmd.equals("COLLECT_SAMPLE")) {
            response.put("message", "[" + timestamp + "] PAYLOAD: MAGNETOSPHERE PARTICLE INSTRUMENT ACTIVATED // BUFFER LOADING NOMINAL");
        } else if (baseCmd.equals("REBOOT_OBC")) {
            response.put("message", "[" + timestamp + "] CRITICAL: ON-BOARD PROCESSING CORE SHUTTING DOWN FOR REBOOT. GROUND TERMINAL LINK SEVERED.");
            response.put("success", false); // Frontend reads this to change text style to red/error
        } else {
            response.put("message", "[" + timestamp + "] ERROR: UNRECOGNIZED UPLINK MACRO. TYPE 'HELP' FOR SYSTEM TELECOMMANDS.");
            response.put("success", false);
        }

        return response;
    }}