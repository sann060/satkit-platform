package com.satkit.satkit_backend.dto;

import com.satkit.satkit_backend.Model.SubsystemStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SubsystemStatusDTO {
    private Long id;
    private Long missionId;
    private LocalDateTime timestamp;
    private SubsystemStatus.Subsystem subsystem;
    private SubsystemStatus.StatusLevel status;
    private Long uptimeSeconds;
    private String notes;
}