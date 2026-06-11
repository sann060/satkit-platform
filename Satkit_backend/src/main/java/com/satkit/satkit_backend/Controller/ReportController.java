package com.satkit.satkit_backend.Controller;


import com.satkit.satkit_backend.Model.Report;
import com.satkit.satkit_backend.Repository.*;
import com.satkit.satkit_backend.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportRepository reportRepo;
    private final MissionRepository missionRepo;
    private final TeamRepository teamRepo;

    // GET /reports
    @GetMapping
    public List<ReportDTO> getAllReports() {
        return reportRepo.findAll().stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // GET /reports/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ReportDTO> getReportById(@PathVariable Long id) {
        return reportRepo.findById(id)
                .map(m -> ResponseEntity.ok(MissionMapper.toDTO(m)))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /reports
    @PostMapping
    public ResponseEntity<ReportDTO> createReport(@RequestBody Report report) {
        Long missionId = report.getMission().getId();
        Long teamId = report.getTeam().getId();

        return missionRepo.findById(missionId).map(mission ->
                teamRepo.findById(teamId).map(team -> {
                    report.setMission(mission);
                    report.setTeam(team);
                    return ResponseEntity.ok(MissionMapper.toDTO(reportRepo.save(report)));
                }).orElse(ResponseEntity.notFound().build())
        ).orElse(ResponseEntity.notFound().build());
    }

    // PUT /reports/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ReportDTO> updateReport(@PathVariable Long id,
                                                  @RequestBody Report updated) {
        return reportRepo.findById(id).map(existing -> {
            existing.setTitle(updated.getTitle());
            existing.setContent(updated.getContent());
            existing.setPresentationUrl(updated.getPresentationUrl());
            return ResponseEntity.ok(MissionMapper.toDTO(reportRepo.save(existing)));
        }).orElse(ResponseEntity.notFound().build());
    }
}