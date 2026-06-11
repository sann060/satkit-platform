import React, { useEffect, useState } from 'react';
import { fetchMissions } from '../api/telemetry';

const C = {
  card: { background: 'var(--bg-card)', borderRadius: 10, padding: '24px 28px', border: '1px solid #ddd' },
};

const steps = [
  { label: 'Pre-launch checks',   sub: 'Completed · All systems nominal',   done: true,  active: false },
  { label: 'Launch & separation', sub: 'T+00:12:08 · Confirmed',             done: true,  active: false },
  { label: 'Orbit insertion',     sub: '412 km LEO · Nominal inclination',   done: true,  active: false },
  { label: 'Data collection',     sub: 'In progress · 34% complete',         done: false, active: true  },
  { label: 'Deorbit burn',        sub: 'Scheduled T+72 h',                   done: false, active: false },
  { label: 'Recovery & report',   sub: 'Pending deorbit',                    done: false, active: false },
];

const health = [
  { name: 'Thermal',   status: 'OK',    color: 'var(--green)'  },
  { name: 'Power',     status: 'OK',    color: 'var(--green)'  },
  { name: 'ADCS',      status: 'OK',    color: 'var(--green)'  },
  { name: 'Comms',     status: 'OK',    color: 'var(--green)'  },
  { name: 'Structure', status: 'Watch', color: 'var(--yellow)' },
];

export default function TeamProgress() {
  const [teamName, setTeamName]       = useState(null);
  const [missionName, setMissionName] = useState(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    fetchMissions()
      .then(missions => {
        if (missions && missions.length > 0) {
          setTeamName(missions[0].teamName ?? null);
          setMissionName(missions[0].name   ?? null);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Team + Mission banner — only shown when data exists */}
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
        <div style={{
          ...C.card,
          padding: '14px 24px',
          color: 'var(--text-muted)',
          fontSize: 13,
        }}>
          No team or mission found. POST to /missions with a linked team to see data here.
        </div>
      )}

      {/* Progress + Status grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>

        {/* Progress */}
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
                {step.done && (
                  <span style={{ color: '#fff', fontSize: 12 }}>✓</span>
                )}
                {step.active && (
                  <div style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: 'var(--accent2)',
                    animation: 'pulse 1.5s infinite',
                  }} />
                )}
              </div>
              <div>
                <div style={{
                  fontSize: 14,
                  fontWeight: step.active ? 700 : 500,
                  color: step.done
                    ? 'var(--text-dark)'
                    : step.active
                    ? 'var(--accent2)'
                    : 'var(--text-muted)',
                }}>
                  {step.label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {step.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Status */}
        <div style={C.card}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Status</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Subsystem health</div>
          {health.map((item, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 0',
              borderBottom: i < health.length - 1 ? '1px solid rgba(0,0,0,0.07)' : 'none',
            }}>
              <span style={{ fontSize: 14, color: 'var(--text-dark)' }}>{item.name}</span>
              <span style={{
                fontSize: 12, fontWeight: 700,
                color: item.color,
                background: item.color + '18',
                padding: '3px 12px', borderRadius: 12,
              }}>
                {item.status}
              </span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}