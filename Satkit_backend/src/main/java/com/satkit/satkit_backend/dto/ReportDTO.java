package com.satkit.satkit_backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReportDTO {
    private Long id;
    private Long missionId;
    private Long teamId;
    private String title;
    private String content;
    private String presentationUrl;
    private LocalDateTime submittedAt;
}