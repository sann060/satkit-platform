package com.satkit.satkit_backend.Repository;

import com.satkit.satkit_backend.Model.MissionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MissionLogRepository extends JpaRepository<MissionLog, Long> {
    List<MissionLog> findByMissionId(Long missionId);
    List<MissionLog> findByMissionIdOrderByTimestampDesc(Long missionId);
    List<MissionLog> findByMissionIdAndLevel(Long missionId, MissionLog.LogLevel level);
    List<MissionLog> findByMissionIdAndLevelOrderByTimestampDesc(Long missionId, MissionLog.LogLevel level);
}