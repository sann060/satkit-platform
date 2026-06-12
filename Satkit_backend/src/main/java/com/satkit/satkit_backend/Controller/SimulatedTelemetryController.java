package com.satkit.satkit_backend.Controller;

import org.springframework.web.bind.annotation.*;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.Random;
import java.util.Arrays;

@RestController
@RequestMapping("/simulated")
@CrossOrigin(origins = "http://localhost:3000") // Ensures your React frontend can reach this endpoint without CORS blocks
public class SimulatedTelemetryController {

    private final Random random = new Random();

    // Persistent state — values drift smoothly between calls
    private double batteryPct     = 88.0;
    private double batteryVoltage = 7.40;
    private double current        = 0.82;
    private double temperature    = 31.0;
    private double panelTemp      = 35.0;
    private double signalStrength = -72.0;
    private double imuX           = 0.02;
    private double imuY           = -0.01;
    private int    packets        = 1200;
    private int    reactionWheel  = 1050;
    private double pitch          = 2.4;
    private double roll           = -0.8;
    private double yaw            = 45.0;
    private double humidity       = 52.0;
    private double light          = 820.0;
    private long   uptimeBase     = 86400;
    private long   startTime      = System.currentTimeMillis();

    // Smoothly drift a value by a small random step, clamped to min/max
    private double drift(double value, double step, double min, double max) {
        double change = (random.nextDouble() * 2 - 1) * step;
        return Math.max(min, Math.min(max, value + change));
    }

    @GetMapping("/telemetry")
    public Map<String, Object> getSimulatedTelemetry() {

        // Smooth drift — tiny changes each tick
        batteryPct     = drift(batteryPct,     0.05, 70.0,  95.0);
        batteryVoltage = drift(batteryVoltage, 0.02, 7.20,  7.65);
        current        = drift(current,        0.02, 0.60,  1.10);
        temperature    = drift(temperature,    0.3,  26.0,  36.0);
        panelTemp      = drift(panelTemp,      0.4,  28.0,  42.0);
        signalStrength = drift(signalStrength, 0.5,  -85.0, -60.0);
        imuX           = drift(imuX,           0.005, -0.15, 0.15);
        imuY           = drift(imuY,           0.005, -0.15, 0.15);
        pitch          = drift(pitch,          0.1,  -8.0,  8.0);
        roll           = drift(roll,           0.1,  -8.0,  8.0);
        yaw            = drift(yaw,            0.3,  0.0,   360.0);
        humidity       = drift(humidity,       0.2,  40.0,  65.0);
        light          = drift(light,          5.0,  400.0, 1000.0);
        reactionWheel  = (int) drift(reactionWheel, 5, 900, 1300);
        packets       += random.nextInt(3) + 1;

        long elapsedSeconds = (System.currentTimeMillis() - startTime) / 1000;
        long uptime = uptimeBase + elapsedSeconds;

        return Map.ofEntries(
                Map.entry("mission_time",         LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"))),
                Map.entry("battery_voltage",      Math.round(batteryVoltage * 100.0) / 100.0),
                Map.entry("current",              Math.round(current * 100.0) / 100.0),
                Map.entry("battery_percentage",   (int) Math.round(batteryPct)),
                Map.entry("temperature",          Math.round(temperature * 10.0) / 10.0),
                Map.entry("panel_temp",           Math.round(panelTemp * 10.0) / 10.0),
                Map.entry("humidity",             (int) Math.round(humidity)),
                Map.entry("imu_x",                Math.round(imuX * 1000.0) / 1000.0),
                Map.entry("imu_y",                Math.round(imuY * 1000.0) / 1000.0),
                Map.entry("imu_z",                9.81),
                Map.entry("reaction_wheel_speed", reactionWheel),
                Map.entry("signal_strength",      Math.round(signalStrength * 10.0) / 10.0),
                Map.entry("packets_received",     packets),
                Map.entry("link_status",          "ACTIVE"),
                Map.entry("pitch",                Math.round(pitch * 10.0) / 10.0),
                Map.entry("roll",                 Math.round(roll * 10.0) / 10.0),
                Map.entry("yaw",                  Math.round(yaw * 10.0) / 10.0),
                Map.entry("light",                (int) Math.round(light)),
                Map.entry("system_status",        "nominal"),
                Map.entry("cdhs_uptime",          uptime),
                Map.entry("board_status",         "NOMINAL")
        );
    }

    @PostMapping("/command")
    public Map<String, Object> executeCommand(@RequestBody Map<String, String> payload) {
        String rawCommand = payload.get("command");
        String responseMessage;
        boolean success = true;

        if (rawCommand == null || rawCommand.trim().isEmpty()) {
            return Map.of("success", false, "message", "Error: Empty command payload received.");
        }

        // Clean up text and parse spaces to isolate parameters (e.g. "UPDATE_BEACON 5 HEALTHY")
        String trimmedInput = rawCommand.trim();
        String[] parts = trimmedInput.split("\\s+");
        String baseCmd = parts[0].toUpperCase();

        // Process real-world CubeSat flight scenarios mapped out from the SUCHAI flight logs
        switch (baseCmd) {
            case "RESET_WDT":
                responseMessage = "OBC: WATCHDOG TIMER RESET SUCCESSFUL // COUNTER REGISTERS CLEAR [0x00]";
                break;

            case "DOWNLOAD_TM":
                responseMessage = "TRX: SUB-ORBITAL LINK CONFIRMED. DOWNLOADING TELEMETRY PACKETS 0x001 THROUGH 0x14F...";
                break;

            case "UPDATE_BEACON":
                String period = parts.length > 1 ? parts[1] : "1";
                String textPayload = parts.length > 2 ? String.join(" ", Arrays.copyOfRange(parts, 2, parts.length)) : "SAT-KIT-MVP";
                responseMessage = String.format("TRX: BEACON SCHEDULE RECONFIGURED. PERIOD: %sm | DATA STRING: \"%s\"", period, textPayload);
                break;

            case "QUEUE_SCIENCE":
                String scheduleTime = parts.length > 1 ? parts[1] : "00:00";
                responseMessage = String.format("OBC: AUTONOMOUS FLIGHT TASK ASSIGNED. MISSION TIMELINE LOGGED FOR STAMP [%s]", scheduleTime);
                break;

            case "COLLECT_SAMPLE":
                responseMessage = "PAYLOAD: MAGNETOSPHERE PARTICLE INSTRUMENT ACTIVATED // BUFFER LOADING NOMINAL";
                break;

            case "REBOOT_OBC":
                responseMessage = "CRITICAL: ON-BOARD PROCESSING CORE SHUTTING DOWN FOR REBOOT. GROUND TERMINAL LINK SEVERED.";
                success = false; // Emphasizes failure/severed linkage color mapping in React CSS styles
                break;

            case "HELP":
                responseMessage = "AVAILABLE GROUND TELECOMMANDS: [DOWNLOAD_TM, UPDATE_BEACON, RESET_WDT, QUEUE_SCIENCE, COLLECT_SAMPLE, REBOOT_OBC]";
                break;

            default:
                responseMessage = String.format("ERR: UNRECOGNIZED TELECOMMAND CONTEXT [%s]. TYPE 'HELP' FOR VALID DISPATCH STRINGS.", baseCmd);
                success = false;
                break;
        }

        return Map.of(
                "success", success,
                "message", responseMessage,
                "timestamp", LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"))
        );
    }
}