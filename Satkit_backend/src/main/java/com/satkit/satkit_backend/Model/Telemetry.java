package com.satkit.satkit_backend.Model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "telemetry")
@Data
@NoArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Telemetry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mission_id", nullable = false)
    @JsonIgnoreProperties({"telemetryList", "subsystemStatuses", "missionLogs", "reports", "createdAt", "team"})
    private Mission mission;

    @Column(name = "timestamp")
    private LocalDateTime timestamp;

    @Column(name = "battery_voltage")
    private Double batteryVoltage;

    @Column(name = "battery_current")
    private Double batteryCurrent;

    @Column(name = "panel_temp")
    private Double panelTemp;

    @Column(name = "system_temp")
    private Double systemTemp;

    @Column(name = "solar_current")
    private Double solarCurrent;

    @PrePersist
    public void prePersist() {
        this.timestamp = LocalDateTime.now();
    }
}