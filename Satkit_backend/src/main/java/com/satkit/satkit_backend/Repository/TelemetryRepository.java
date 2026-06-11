package com.satkit.satkit_backend.Repository;

import com.satkit.satkit_backend.Model.Telemetry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TelemetryRepository extends JpaRepository<Telemetry, Long> {
    List<Telemetry> findByMissionId(Long missionId);
    List<Telemetry> findByMissionIdAndTimestampBetween(Long missionId, LocalDateTime from, LocalDateTime to);
}