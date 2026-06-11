package com.satkit.satkit_backend.Repository;

import com.satkit.satkit_backend.Model.Mission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MissionRepository extends JpaRepository<Mission, Long> {
    List<Mission> findByTeamId(Long teamId);
    List<Mission> findByFlightPhase(String flightPhase);
}