package com.satkit.satkit_backend.Model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;


@Entity
@Table(name = "subsystem_status")
@Data
@NoArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class SubsystemStatus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    @Column(name = "timestamp")
    private LocalDateTime timestamp;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Subsystem subsystem;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusLevel status;

    @Column(name = "uptime_seconds")
    private Long uptimeSeconds;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @PrePersist
    public void prePersist() {
        this.timestamp = LocalDateTime.now();
    }

    public enum Subsystem {
        EPS, CDHS, ADCS, COMMS, PAYLOAD
    }

    public enum StatusLevel {
        NOMINAL, WARNING, CRITICAL, OFFLINE
    }
}