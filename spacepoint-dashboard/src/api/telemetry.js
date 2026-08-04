const BASE = 'http://localhost:8000';

export async function fetchSimulatedTelemetry() {
  const response = await fetch('http://localhost:8000/api/telemetry/latest');
  if (!response.ok) {
    throw new Error('Ground Station Downlink Disconnected');
  }
  return await response.json();
}

export const fetchMissions = () =>
  fetch(`${BASE}/missions`).then(r => r.json());

export const fetchMission = (id) =>
  fetch(`${BASE}/missions/${id}`).then(r => r.json());

export const fetchTelemetry = (missionId) =>
  fetch(`${BASE}/missions/${missionId}/telemetry`).then(r => r.json());

export const fetchLogs = (missionId) =>
  fetch(`${BASE}/missions/${missionId}/logs`).then(r => r.json());

export const fetchSubsystems = (missionId) =>
  fetch(`${BASE}/missions/${missionId}/subsystems`).then(r => r.json());

export const postTelemetry = (missionId, data) =>
  fetch(`${BASE}/missions/${missionId}/telemetry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json());

export const fetchLogsByLevel = (missionId, level) =>
  fetch(`${BASE}/missions/${missionId}/logs/filter?level=${level}`).then(r => r.json());

export const postLog = (missionId, level, message) =>
  fetch(`${BASE}/missions/${missionId}/logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level, message })
  }).then(r => r.json());

export const deleteLog = (missionId, logId) =>
  fetch(`${BASE}/missions/${missionId}/logs/${logId}`, {
    method: 'DELETE'
  });

  