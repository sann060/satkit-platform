package com.satkit.satkit_backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TelemetryDTO {
    private Long id;
    private Long missionId;
    private LocalDateTime timestamp;
    private Double batteryVoltage;
    private Double batteryCurrent;
    private Double panelTemp;
    private Double systemTemp;
    private Double solarCurrent;
}