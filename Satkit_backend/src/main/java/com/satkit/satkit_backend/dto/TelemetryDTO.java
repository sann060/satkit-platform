package com.satkit.satkit_backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TelemetryDTO {
    private Long id;
    private Long missionId;
    private LocalDateTime timestamp;
    private Double pitch;
    private Double roll;
    private Double yaw;
    private Double batteryVoltage;
    private Double batteryCurrent;
    private Integer batteryPercentage;
    private Double panelTemp;
    private Double systemTemp;
    private String missionTime;
    private Double solarCurrent;
}