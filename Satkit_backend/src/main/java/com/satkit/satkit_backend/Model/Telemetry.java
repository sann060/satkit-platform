package com.satkit.satkit_backend.Model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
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
    @JoinColumn(name = "mission_id", nullable = true) // Allow null for simulation cache
    @JsonIgnoreProperties({"telemetryList", "subsystemStatuses", "missionLogs", "reports", "createdAt", "team"})
    private Mission mission;

    @Column(name = "timestamp")
    private LocalDateTime timestamp;

    @Column(name = "pitch")
    private Double pitch = 0.0;

    @Column(name = "roll")
    private Double roll = 0.0;

    @Column(name = "yaw")
    private Double yaw = 0.0;

    @Column(name = "battery_voltage")
    @JsonProperty("battery_voltage")
    private Double batteryVoltage = 7.4;

    @Column(name = "battery_current")
    @JsonProperty("current")
    private Double batteryCurrent = 0.0;

    @Column(name = "battery_percentage")
    @JsonProperty("battery_percentage")
    private Integer batteryPercentage = 100;

    @Column(name = "panel_temp")
    @JsonProperty("panel_temp")
    private Double panelTemp = 20.0;

    @Column(name = "system_temp")
    @JsonProperty("temperature")
    private Double systemTemp = 25.0;

    @Transient // Not saved to DB, used only for React UI
    @JsonProperty("mission_time")
    private String missionTime;

    // ADCS Fields
    @Transient
    @JsonProperty("imu_x")
    private Double imuX = 0.0;

    @Transient
    @JsonProperty("imu_y")
    private Double imuY = 0.0;

    @Transient
    @JsonProperty("imu_z")
    private Double imuZ = 0.0;

    @Transient
    @JsonProperty("reaction_wheel_speed")
    private Double reactionWheelSpeed = 0.0;

    // COMMS & Payload
    @Transient
    @JsonProperty("packets_received")
    private Integer packetsReceived = 0;

    @Transient
    @JsonProperty("light")
    private Double light = 0.0;

    @Transient
    @JsonProperty("humidity")
    private Double humidity = 45.0;

    @Transient
    @JsonProperty("signal_strength")
    private Double signalStrength = 65.0;

    @PrePersist
    public void prePersist() {
        this.timestamp = LocalDateTime.now();
    }


}