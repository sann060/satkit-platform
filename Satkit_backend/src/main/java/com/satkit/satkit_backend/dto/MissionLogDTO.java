package com.satkit.satkit_backend.dto;

import com.satkit.satkit_backend.Model.MissionLog;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MissionLogDTO {
    private Long id;
    private Long missionId;
    private LocalDateTime timestamp;
    private MissionLog.LogLevel level;
    private String message;
}