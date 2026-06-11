package com.satkit.satkit_backend.Controller;

import com.satkit.satkit_backend.dto.MissionLogDTO;
import com.satkit.satkit_backend.dto.MissionMapper;
import com.satkit.satkit_backend.Model.MissionLog;
import com.satkit.satkit_backend.Repository.MissionLogRepository;
import com.satkit.satkit_backend.Repository.MissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/missions")
@RequiredArgsConstructor
public class MissionLogController {

    private final MissionLogRepository logRepo;
    private final MissionRepository missionRepo;

    // GET /missions/{id}/logs
    @GetMapping("/{id}/logs")
    public List<MissionLogDTO> getLogs(@PathVariable Long id) {
        return logRepo.findByMissionIdOrderByTimestampDesc(id)
                .stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // GET /missions/{id}/logs?level=WARNING
    @GetMapping("/{id}/logs/filter")
    public List<MissionLogDTO> getLogsByLevel(
            @PathVariable Long id,
            @RequestParam MissionLog.LogLevel level) {
        return logRepo.findByMissionIdAndLevelOrderByTimestampDesc(id, level)
                .stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // POST /missions/{id}/logs
    @PostMapping("/{id}/logs")
    public ResponseEntity<MissionLogDTO> postLog(
            @PathVariable Long id,
            @RequestBody MissionLog log) {
        return missionRepo.findById(id).map(mission -> {
            log.setMission(mission);
            return ResponseEntity.ok(MissionMapper.toDTO(logRepo.save(log)));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /missions/{id}/logs/{logId}
    @DeleteMapping("/{id}/logs/{logId}")
    public ResponseEntity<Void> deleteLog(
            @PathVariable Long id,
            @PathVariable Long logId) {
        if (!logRepo.existsById(logId)) return ResponseEntity.notFound().build();
        logRepo.deleteById(logId);
        return ResponseEntity.noContent().build();
    }
}