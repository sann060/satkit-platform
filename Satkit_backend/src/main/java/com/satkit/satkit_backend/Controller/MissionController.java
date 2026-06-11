package com.satkit.satkit_backend.Controller;


import com.satkit.satkit_backend.Model.Mission;
import com.satkit.satkit_backend.Model.MissionLog;
import com.satkit.satkit_backend.Model.Telemetry;
import com.satkit.satkit_backend.Repository.MissionLogRepository;
import com.satkit.satkit_backend.Repository.MissionRepository;
import com.satkit.satkit_backend.Repository.TelemetryRepository;
import com.satkit.satkit_backend.dto.MissionDTO;
import com.satkit.satkit_backend.dto.MissionLogDTO;
import com.satkit.satkit_backend.dto.MissionMapper;
import com.satkit.satkit_backend.dto.TelemetryDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/missions")
@RequiredArgsConstructor
public class MissionController {

    private final MissionRepository missionRepo;
    private final TelemetryRepository telemetryRepo;

    // GET /missions
    @GetMapping
    public List<MissionDTO> getAllMissions() {
        return missionRepo.findAll().stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // GET /missions/{id}
    @GetMapping("/{id}")
    public ResponseEntity<MissionDTO> getMissionById(@PathVariable Long id) {
        return missionRepo.findById(id)
                .map(m -> ResponseEntity.ok(MissionMapper.toDTO(m)))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /missions
    @PostMapping
    public MissionDTO createMission(@RequestBody Mission mission) {
        return MissionMapper.toDTO(missionRepo.save(mission));
    }

    // PUT /missions/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Mission> updateMission(@PathVariable Long id,
                                                 @RequestBody Mission updated) {
        return missionRepo.findById(id).map(existing -> {
            existing.setName(updated.getName());
            existing.setLaunchDate(updated.getLaunchDate());
            existing.setFlightPhase(updated.getFlightPhase());
            return ResponseEntity.ok(missionRepo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /missions/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMission(@PathVariable Long id) {
        if (!missionRepo.existsById(id)) return ResponseEntity.notFound().build();
        missionRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // GET /missions/{id}/telemetry
    @GetMapping("/{id}/telemetry")
    public List<TelemetryDTO> getTelemetry(@PathVariable Long id) {
        return telemetryRepo.findByMissionId(id).stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // POST /missions/{id}/telemetry
    @PostMapping("/{id}/telemetry")
    public ResponseEntity<TelemetryDTO> postTelemetry(@PathVariable Long id,
                                                      @RequestBody Telemetry telemetry) {
        return missionRepo.findById(id).map(mission -> {
            telemetry.setMission(mission);
            return ResponseEntity.ok(MissionMapper.toDTO(telemetryRepo.save(telemetry)));
        }).orElse(ResponseEntity.notFound().build());
    }

}