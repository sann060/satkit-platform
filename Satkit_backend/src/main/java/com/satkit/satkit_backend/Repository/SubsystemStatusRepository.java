package com.satkit.satkit_backend.Repository;

import com.satkit.satkit_backend.Model.SubsystemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SubsystemStatusRepository extends JpaRepository<SubsystemStatus, Long> {
    List<SubsystemStatus> findByMissionId(Long missionId);
    List<SubsystemStatus> findByMissionIdAndSubsystem(Long missionId, SubsystemStatus.Subsystem subsystem);
    List<SubsystemStatus> findByMissionIdAndStatus(Long missionId, SubsystemStatus.StatusLevel status);
}