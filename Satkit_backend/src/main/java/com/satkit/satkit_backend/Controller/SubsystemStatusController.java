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
            @RequestBody SubsystemStatus incomingStatus) {

        return missionRepo.findById(id).map(mission -> {
            // 1. Look up if an entry already exists for this subsystem on this specific mission
            List<SubsystemStatus> existingRecords = subsystemRepo.findByMissionIdAndSubsystem(id, incomingStatus.getSubsystem());

            SubsystemStatus recordToSave;
            if (!existingRecords.isEmpty()) {
                // 2. If it exists, overwrite the old record instead of creating a duplicate row
                recordToSave = existingRecords.get(0);
                recordToSave.setStatus(incomingStatus.getStatus());
                if (incomingStatus.getUptimeSeconds() != null) {
                    recordToSave.setUptimeSeconds(incomingStatus.getUptimeSeconds());
                }
                if (incomingStatus.getNotes() != null) {
                    recordToSave.setNotes(incomingStatus.getNotes());
                }
            } else {
                // 3. Only insert a brand new row if this is the first time setting up the subsystem
                recordToSave = incomingStatus;
                recordToSave.setMission(mission);
            }

            // 4. Persist cleanly to MySQL
            SubsystemStatus saved = subsystemRepo.save(recordToSave);
            return ResponseEntity.ok(MissionMapper.toDTO(saved));
        }).orElse(ResponseEntity.notFound().build());
    }


    //for admin control
    @PutMapping("/{id}/subsystems/toggle")
    public ResponseEntity<?> toggleSubsystem(
            @PathVariable Long id,
            @RequestParam SubsystemStatus.Subsystem name,
            @RequestParam SubsystemStatus.StatusLevel status) {

        return missionRepo.findById(id).map(mission -> {
            // 1. Check if this subsystem already has a row in the database for this mission
            java.util.List<SubsystemStatus> existing = subsystemRepo.findByMissionIdAndSubsystem(id, name);

            SubsystemStatus statusRecord;
            if (!existing.isEmpty()) {
                // If it exists, grab the existing one to change it
                statusRecord = existing.get(0);
            } else {
                // If it doesn't exist, create a clean new record
                statusRecord = new SubsystemStatus();
                statusRecord.setMission(mission);
                statusRecord.setSubsystem(name);
            }

            // 2. Set the status (e.g., OFFLINE to hide it, NOMINAL to show it)
            statusRecord.setStatus(status);
            statusRecord.setUptimeSeconds(0L);
            statusRecord.setNotes("Updated via Admin Master Panel Control.");

            // 3. Save it back to the database
            subsystemRepo.save(statusRecord);
            return ResponseEntity.ok("Subsystem " + name + " successfully set to " + status);
        }).orElse(ResponseEntity.notFound().build());
    }

}