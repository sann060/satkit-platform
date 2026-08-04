import React, { useEffect, useState, useCallback } from 'react';
import { fetchMissions, fetchSubsystems } from '../api/telemetry';

const C = {
  card: {
    background: 'var(--bg-card)', borderRadius: 10,
    padding: '18px 22px', border: '1px solid #ddd',
    position: 'relative', overflow: 'hidden'
  },
  lockedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(255, 255, 255, 0.85)', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', alignItems: 'center', zIndex: 10, backdropFilter: 'blur(4px)'
  }
};

function Row({ label, value, mono }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '9px 0', borderBottom: '1px solid rgba(0,0,0,0.07)',
    }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{
        fontSize: 13, fontWeight: 600, color: 'var(--text-dark)',
        fontFamily: mono ? 'var(--mono)' : 'var(--sans)',
      }}>{value}</span>
    </div>
  );
}

function BigCard({ label, value, unit, isLocked }) {
  return (
    <div style={{ ...C.card, flex: 1 }}>
      {isLocked && (
        <div style={C.lockedOverlay}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>🔒 Locked</span>
        </div>
      )}
      <div style={{ 
        filter: isLocked ? 'blur(12px)' : 'none', 
        opacity: isLocked ? 0.05 : 1,
        pointerEvents: isLocked ? 'none' : 'auto'
      }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 32, fontWeight: 700, color: 'var(--text-dark)' }}>
          {value} <span style={{ fontSize: 14, color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>{unit}</span>
        </div>
      </div>
    </div>
  );
}

export default function MissionOverview({ telemetry: t, selectedTeamId }) {
  const [missions, setMissions] = useState([]);
  const [subsystemLocks, setSubsystemLocks] = useState({});

  // Unified team reference target matching context passed down from App.js
  const missionId = selectedTeamId || 1;

  useEffect(() => {
    fetchMissions().then(setMissions).catch(() => {});
  }, []);

  // Safely find the current team mission context metadata row
  const mission = missions.find(m => m.id === missionId) || missions[0];

  const loadSubsystemLocks = useCallback(() => {
    if (!missionId) return;
    fetchSubsystems(missionId)
      .then(data => {
        const lockMap = {};
        data.forEach(item => {
          lockMap[item.subsystem] = item.status === 'OFFLINE';
        });
        setSubsystemLocks(lockMap);
      })
      .catch(() => {});
  }, [missionId]);

  useEffect(() => {
    loadSubsystemLocks();
    const id = setInterval(loadSubsystemLocks, 5000);
    return () => clearInterval(id);
  }, [loadSubsystemLocks]);

  const groundStations = [
    { name: 'Dubai GS', frames: 482 },
    { name: 'SatNOGS-EU-01', frames: 341 },
    { name: 'Abu Dhabi GS', frames: 298 },
    { name: 'SatNOGS-US-12', frames: 211 },
    { name: 'Sharjah SAT GS', frames: 189 },
  ];

  const isAdcsLocked = subsystemLocks['ADCS'] !== false;
  const isCommsLocked = subsystemLocks['COMMS'] !== false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Row 1 — mission info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        {[
          { label: 'Mission Name', value: mission?.name ?? 'SAT-01 LEO Mission' },
          { label: 'Launch Date', value: mission?.launchDate ?? '2025-06-01' },
          { label: 'Flight Phase', value: mission?.flightPhase ?? 'Data Collection' },
        ].map(({ label, value }) => (
          <div key={label} style={C.card}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>{label} :</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 15, fontWeight: 600 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Row 2 — big metrics bound to ADCS */}
      <div style={{ display: 'flex', gap: 16 }}>
        <BigCard label="Altitude" value={(549.8 + (Math.random() * 0.4 - 0.2)).toFixed(1)} unit="Km" isLocked={isAdcsLocked} />
        <BigCard label="Inclination" value="97.5" unit="deg" isLocked={isAdcsLocked} />
        <BigCard label="Velocity" value="7.6" unit="Km/s" isLocked={isAdcsLocked} />
      </div>

      {/* Row 3 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div style={C.card}>
          {isAdcsLocked && <div style={C.lockedOverlay}><span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>🔒 Locked</span></div>}
          <div style={{ filter: isAdcsLocked ? 'blur(12px)' : 'none', opacity: isAdcsLocked ? 0.05 : 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Attitude</div>
            <Row label="Pitch" value={`${t?.pitch?.toFixed(1) ?? '+2.4'}°`} mono />
            <Row label="Roll"  value={`${t?.roll?.toFixed(1)  ?? '-0.8'}°`} mono />
            <Row label="Yaw"   value={`${t?.yaw?.toFixed(1)   ?? '+1.1'}°`} mono />
            <Row label="Mode"  value="Nadir lock" />
          </div>
        </div>

        <div style={{ ...C.card, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          {subsystemLocks['PAYLOAD'] !== false && <div style={C.lockedOverlay}><span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>🔒 Locked</span></div>}
          <div style={{ filter: subsystemLocks['PAYLOAD'] !== false ? 'blur(12px)' : 'none', opacity: subsystemLocks['PAYLOAD'] !== false ? 0.05 : 1, textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>Payload Power State</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700 }}>ON</div>
          </div>
        </div>

        <div style={{ ...C.card, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          {subsystemLocks['EPS'] !== false && <div style={C.lockedOverlay}><span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>🔒 Locked</span></div>}
          <div style={{ filter: subsystemLocks['EPS'] !== false ? 'blur(12px)' : 'none', opacity: subsystemLocks['EPS'] !== false ? 0.05 : 1, textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>Solar Array Current</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700 }}>
              {t?.current?.toFixed(2) ?? '2.68'} <span style={{ fontSize: 14, color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>A</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4 — Linked to COMMS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div style={{ ...C.card, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>GPS Power State</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 700 }}>ON · 6 sats</div>
        </div>

        <div style={{ ...C.card, padding: 0, border: 'none', position: 'relative' }}>
          {isCommsLocked && <div style={C.lockedOverlay}><span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>🔒 Locked</span></div>}
          <div style={{ filter: isCommsLocked ? 'blur(12px)' : 'none', opacity: isCommsLocked ? 0.05 : 1, display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
            <div style={{ ...C.card, flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>Last Frame Rcvd By</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700 }}>Dubai GS</div>
            </div>
            <div style={{ ...C.card, flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>Last Frame (UTC)</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700 }}>{t?.mission_time ?? '--:--:--'}</div>
            </div>
          </div>
        </div>

        <div style={{ ...C.card, position: 'relative' }}>
          {isCommsLocked && <div style={C.lockedOverlay}><span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>🔒 Locked</span></div>}
          <div style={{ filter: isCommsLocked ? 'blur(12px)' : 'none', opacity: isCommsLocked ? 0.05 : 1 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 500 }}>Ground Stations Leaderboard</div>
            {groundStations.map((gs, i) => (
              <div key={gs.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: i < groundStations.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none' }}>
                <span style={{ width: 16, fontSize: 12, color: 'var(--text-muted)' }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: 13 }}>{gs.name}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>{gs.frames} f</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}