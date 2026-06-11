package com.satkit.satkit_backend.Controller;


import com.satkit.satkit_backend.Model.Report;
import com.satkit.satkit_backend.Model.Team;
import com.satkit.satkit_backend.Repository.ReportRepository;
import com.satkit.satkit_backend.Repository.TeamRepository;
import com.satkit.satkit_backend.dto.MissionMapper;
import com.satkit.satkit_backend.dto.ReportDTO;
import com.satkit.satkit_backend.dto.TeamDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamRepository teamRepo;
    private final ReportRepository reportRepo;

    // GET /teams
    @GetMapping
    public List<TeamDTO> getAllTeams() {
        return teamRepo.findAll().stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // GET /teams/{id}
    @GetMapping("/{id}")
    public ResponseEntity<TeamDTO> getTeamById(@PathVariable Long id) {
        return teamRepo.findById(id)
                .map(t -> ResponseEntity.ok(MissionMapper.toDTO(t)))
                .orElse(ResponseEntity.notFound().build());
    }


    // POST /teams
    @PostMapping
    public TeamDTO createTeam(@RequestBody Team team) {
        return MissionMapper.toDTO(teamRepo.save(team));
    }

    // PUT /teams/{id}
    @PutMapping("/{id}")
    public ResponseEntity<TeamDTO> updateTeam(@PathVariable Long id,
                                              @RequestBody Team updated) {
        return teamRepo.findById(id).map(existing -> {
            existing.setName(updated.getName());
            return ResponseEntity.ok(MissionMapper.toDTO(teamRepo.save(existing)));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /teams/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTeam(@PathVariable Long id) {
        if (!teamRepo.existsById(id)) return ResponseEntity.notFound().build();
        teamRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // GET /teams/{id}/report
    @GetMapping("/{id}/report")
    public List<ReportDTO> getTeamReports(@PathVariable Long id) {
        return reportRepo.findByTeamId(id).stream()
                .map(MissionMapper::toDTO)
                .toList();
    }
}