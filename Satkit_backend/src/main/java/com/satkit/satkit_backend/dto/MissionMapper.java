package com.satkit.satkit_backend.dto;

import com.satkit.satkit_backend.Model.*;

public class MissionMapper {

    public static MissionDTO toDTO(Mission m) {
        MissionDTO dto = new MissionDTO();
        dto.setId(m.getId());
        dto.setName(m.getName());
        dto.setLaunchDate(m.getLaunchDate());
        dto.setFlightPhase(m.getFlightPhase());
        dto.setCreatedAt(m.getCreatedAt());
        if (m.getTeam() != null) {
            dto.setTeamId(m.getTeam().getId());
            dto.setTeamName(m.getTeam().getName());
        }
        return dto;
    }

    public static TelemetryDTO toDTO(Telemetry t) {
        if (t == null) return null;
        TelemetryDTO dto = new TelemetryDTO();
        dto.setId(t.getId());
        dto.setMissionId(t.getMission() != null ? t.getMission().getId() : null);
        dto.setTimestamp(t.getTimestamp());
        dto.setPitch(t.getPitch());
        dto.setRoll(t.getRoll());
        dto.setYaw(t.getYaw());
        dto.setBatteryVoltage(t.getBatteryVoltage());
        dto.setBatteryCurrent(t.getBatteryCurrent());
        dto.setBatteryPercentage(t.getBatteryPercentage());
        dto.setPanelTemp(t.getPanelTemp());
        dto.setSystemTemp(t.getSystemTemp());
        dto.setMissionTime(t.getMissionTime());
        return dto;
    }

    public static MissionLogDTO toDTO(MissionLog l) {
        MissionLogDTO dto = new MissionLogDTO();
        dto.setId(l.getId());
        dto.setMissionId(l.getMission().getId());
        dto.setTimestamp(l.getTimestamp());
        dto.setLevel(l.getLevel());
        dto.setMessage(l.getMessage());
        return dto;
    }

    public static SubsystemStatusDTO toDTO(SubsystemStatus s) {
        SubsystemStatusDTO dto = new SubsystemStatusDTO();
        dto.setId(s.getId());
        dto.setMissionId(s.getMission().getId());
        dto.setTimestamp(s.getTimestamp());
        dto.setSubsystem(s.getSubsystem());
        dto.setStatus(s.getStatus());
        dto.setUptimeSeconds(s.getUptimeSeconds());
        dto.setNotes(s.getNotes());
        return dto;
    }

    public static ReportDTO toDTO(Report r) {
        ReportDTO dto = new ReportDTO();
        dto.setId(r.getId());
        dto.setMissionId(r.getMission().getId());
        dto.setTeamId(r.getTeam().getId());
        dto.setTitle(r.getTitle());
        dto.setContent(r.getContent());
        dto.setPresentationUrl(r.getPresentationUrl());
        dto.setSubmittedAt(r.getSubmittedAt());
        return dto;
    }

    public static TeamDTO toDTO(Team t) {
        TeamDTO dto = new TeamDTO();
        dto.setId(t.getId());
        dto.setName(t.getName());
        dto.setCreatedAt(t.getCreatedAt());
        return dto;
    }

    public static UserDTO toDTO(User u) {
        UserDTO dto = new UserDTO();
        dto.setId(u.getId());
        dto.setName(u.getName());
        dto.setEmail(u.getEmail());
        dto.setRole(u.getRole());
        dto.setCreatedAt(u.getCreatedAt());
        return dto;
    }
}