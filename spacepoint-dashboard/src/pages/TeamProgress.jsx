import React, { useEffect, useState, useCallback } from 'react';
import { fetchMissions, fetchSubsystems } from '../api/telemetry';

const C = {
  card: { background: 'var(--bg-card)', borderRadius: 10, padding: '24px 28px', border: '1px solid #ddd', position: 'relative', overflow: 'hidden' },
  lockedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(255, 255, 255, 0.85)', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', alignItems: 'center', zIndex: 10, backdropFilter: 'blur(4px)'
  }
};

const steps = [
  { label: 'Pre-launch checks',   sub: 'Completed · All systems nominal',   done: true,  active: false },
  { label: 'Launch & separation', sub: 'T+00:12:08 · Confirmed',            done: true,  active: false },
  { label: 'Orbit insertion',     sub: '412 km LEO · Nominal inclination',   done: true,  active: false },
  { label: 'Data collection',     sub: 'In progress · 34% complete',         done: false, active: true  },
  { label: 'Deorbit burn',        sub: 'Scheduled T+72 h',                   done: false, active: false },
  { label: 'Recovery & report',   sub: 'Pending deorbit',                    done: false, active: false },
];

export default function TeamProgress({ selectedTeamId }) {
  const [teamName, setTeamName]       = useState(null);
  const [missionName, setMissionName] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [subsystemLocks, setSubsystemLocks] = useState({});

  // Unified targeted team contextual runtime reference ID
  const targetId = selectedTeamId || 1;

  // Load team context parameters when active workspace selection modifies
  useEffect(() => {
    setLoading(true);
    fetchMissions()
      .then(missions => {
        if (missions && missions.length > 0) {
          // Track specific mission framework data layer by target context reference
          const activeMission = missions.find(m => m.id === targetId) || missions[0];
          
          // Smart fallback resolving to relational team properties if flat attribute field matches null
          const resolvedTeamName = activeMission.teamName || (activeMission.team ? activeMission.team.name : null);
          
          setTeamName(resolvedTeamName ?? 'Unnamed Workshop Team');
          setMissionName(activeMission.name ?? null);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [targetId]);

  // Load configuration tracking states from subsystem database repository layer
  const loadSubsystemLocks = useCallback(() => {
    fetchSubsystems(targetId)
      .then(data => {
        const lockMap = {};
        data.forEach(item => {
          lockMap[item.subsystem] = item.status === 'OFFLINE';
        });
        setSubsystemLocks(lockMap);
      })
      .catch(() => {});
  }, [targetId]);

  useEffect(() => {
    loadSubsystemLocks();
    const id = setInterval(loadSubsystemLocks, 5000);
    return () => clearInterval(id);
  }, [loadSubsystemLocks]);

  const health = [
    { name: 'Thermal',   status: 'OK',    color: 'var(--green)',  systemKey: 'PAYLOAD' },
    { name: 'Power',     status: 'OK',    color: 'var(--green)',  systemKey: 'EPS' },
    { name: 'ADCS',      status: 'OK',    color: 'var(--green)',  systemKey: 'ADCS' },
    { name: 'Comms',     status: 'OK',    color: 'var(--green)',  systemKey: 'COMMS' },
    { name: 'Structure', status: 'Watch', color: 'var(--yellow)', systemKey: 'CDHS' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Team + Mission banner */}
      {!loading && (teamName || missionName) && (
        <div style={{
          ...C.card,
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <div style={{
              fontSize: 11, color: 'var(--text-muted)', marginBottom: 4,
              textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500,
            }}>
              Team
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: 'var(--text-dark)' }}>
              {teamName ?? '—'}
            </div>
          </div>

          {missionName && (
            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontSize: 11, color: 'var(--text-muted)', marginBottom: 4,
                textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500,
              }}>
                Mission
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 600, color: 'var(--text-dark)' }}>
                {missionName}
              </div>
            </div>
          )}
        </div>
      )}

      {/* No data state */}
      {!loading && !teamName && !missionName && (
        <div style={{ ...C.card, padding: '14px 24px', color: 'var(--text-muted)', fontSize: 13 }}>
          No team or mission found. POST to /missions with a linked team to see data here.
        </div>
      )}

      {/* Progress + Status grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>

        {/* Progress Card */}
        <div style={C.card}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Progress</div>
          {steps.map((step, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 14,
              padding: '12px 0',
              borderBottom: i < steps.length - 1 ? '1px solid rgba(0,0,0,0.07)' : 'none',
            }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                background: step.done ? 'var(--green)' : 'transparent',
                border: step.done ? 'none' : step.active ? '2px solid var(--accent2)' : '2px solid #ccc',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {step.done && <span style={{ color: '#fff', fontSize: 12 }}>✓</span>}
                {step.active && <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent2)' }} />}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: step.active ? 700 : 500, color: step.done ? 'var(--text-dark)' : step.active ? 'var(--accent2)' : 'var(--text-muted)' }}>
                  {step.label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {step.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Status Card — Obscures individual rows if hidden */}
        <div style={C.card}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Status</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Subsystem health</div>
          {health.map((item, i) => {
            const isRowLocked = subsystemLocks[item.systemKey] !== false;

            return (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', position: 'relative',
                borderBottom: i < health.length - 1 ? '1px solid rgba(0,0,0,0.07)' : 'none',
              }}>
                {isRowLocked && (
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', background: 'rgba(255,255,255,0.7)', zIndex: 5 }}>
                    <span style={{ fontSize: 12, marginRight: 8, fontWeight: 600, color: '#333' }}>🔒 Locked</span>
                  </div>
                )}
                <span style={{ fontSize: 14, color: 'var(--text-dark)', filter: isRowLocked ? 'blur(12px)' : 'none', opacity: isRowLocked ? 0.05 : 1 }}>
                  {item.name}
                </span>
                <span style={{
                  fontSize: 12, fontWeight: 700,
                  color: item.color,
                  background: item.color + '18',
                  padding: '3px 12px', borderRadius: 12,
                  filter: isRowLocked ? 'blur(12px)' : 'none',
                  opacity: isRowLocked ? 0.05 : 1
                }}>
                  {item.status}
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}