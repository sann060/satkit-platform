package com.satkit.satkit_backend.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class MissionDTO {
    private Long id;
    private String name;
    private LocalDate launchDate;
    private String flightPhase;
    private LocalDateTime createdAt;
    private Long teamId;
    private String teamName;
}