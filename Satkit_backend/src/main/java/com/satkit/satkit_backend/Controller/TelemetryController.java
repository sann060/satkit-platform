package com.satkit.satkit_backend.Controller;

import com.satkit.satkit_backend.Model.Telemetry;
import com.satkit.satkit_backend.Service.TelemetrySimulationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/telemetry")
@CrossOrigin(origins = "*")
public class TelemetryController {

    @Autowired
    private TelemetrySimulationService simulationService;

    @GetMapping("/latest")
    public Telemetry getLatestTelemetryPacket() {
        return simulationService.getLatestTelemetry();
    }

    @PostMapping("/hardware-upload")
    public ResponseEntity<String> receiveHardwarePacket(@RequestBody Telemetry hardwareData) {
        simulationService.updateFromHardware(hardwareData);
        return ResponseEntity.ok("Physical stream overriding simulation.");
    }

    @PostMapping("/command")
    public ResponseEntity<Map<String, Object>> dispatchCommand(@RequestBody Map<String, String> payload) {
        return ResponseEntity.ok(simulationService.processTelecommand(payload.getOrDefault("command", "HELP")));
    }
}