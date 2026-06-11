package com.satkit.satkit_backend.Controller;


import com.satkit.satkit_backend.Model.SubsystemStatus;
import com.satkit.satkit_backend.Repository.MissionRepository;
import com.satkit.satkit_backend.Repository.SubsystemStatusRepository;
import com.satkit.satkit_backend.dto.MissionMapper;
import com.satkit.satkit_backend.dto.SubsystemStatusDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/missions")
@RequiredArgsConstructor
public class SubsystemStatusController {

    private final SubsystemStatusRepository subsystemRepo;
    private final MissionRepository missionRepo;

    // GET /missions/{id}/subsystems
    @GetMapping("/{id}/subsystems")
    public List<SubsystemStatusDTO> getSubsystems(@PathVariable Long id) {
        return subsystemRepo.findByMissionId(id).stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // GET /missions/{id}/subsystems?name=EPS
    @GetMapping("/{id}/subsystems/filter")
    public List<SubsystemStatusDTO> filterSubsystems(
            @PathVariable Long id,
            @RequestParam(required = false) SubsystemStatus.Subsystem name,
            @RequestParam(required = false) SubsystemStatus.StatusLevel status) {

        if (name != null) return subsystemRepo.findByMissionIdAndSubsystem(id, name).stream()
                .map(MissionMapper::toDTO).toList();
        if (status != null) return subsystemRepo.findByMissionIdAndStatus(id, status).stream()
                .map(MissionMapper::toDTO).toList();
        return subsystemRepo.findByMissionId(id).stream()
                .map(MissionMapper::toDTO).toList();
    }

    // POST /missions/{id}/subsystems
    @PostMapping("/{id}/subsystems")
    public ResponseEntity<SubsystemStatusDTO> postSubsystemStatus(
            @PathVariable Long id,
            @RequestBody SubsystemStatus subsystemStatus) {
        return missionRepo.findById(id).map(mission -> {
            subsystemStatus.setMission(mission);
            return ResponseEntity.ok(MissionMapper.toDTO(subsystemRepo.save(subsystemStatus)));
        }).orElse(ResponseEntity.notFound().build());
    }
}