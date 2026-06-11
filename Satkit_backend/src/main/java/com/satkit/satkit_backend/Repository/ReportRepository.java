package com.satkit.satkit_backend.Repository;

import com.satkit.satkit_backend.Model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByTeamId(Long teamId);
    Optional<Report> findByMissionIdAndTeamId(Long missionId, Long teamId);
}