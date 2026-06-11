package com.satkit.satkit_backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TeamDTO {
    private Long id;
    private String name;
    private LocalDateTime createdAt;
}