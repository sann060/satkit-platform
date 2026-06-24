import React, { useEffect, useState, useCallback } from 'react';
import { fetchMissions, fetchLogs, fetchSubsystems } from '../api/telemetry';

const C = {
  card: { background: 'var(--bg-card)', borderRadius: 10, padding: '20px 24px', border: '1px solid #ddd', position: 'relative', overflow: 'hidden' },
  lockedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(255, 255, 255, 0.75)', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', alignItems: 'center', borderRadius: 10, zIndex: 10,
    backdropFilter: 'blur(4px)' // Extra overlay glass effect
  }
};

function Row({ label, value, color }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '9px 0', borderBottom: '1px solid rgba(0,0,0,0.07)',
    }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{
        fontSize: 13, fontWeight: 600,
        fontFamily: 'var(--mono)',
        color: color || 'var(--text-dark)',
      }}>
        {value}
      </span>
    </div>
  );
}

function Bar({ pct }) {
  const color = pct > 60 ? 'var(--green)' : pct > 30 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div style={{ marginTop: 6, height: 6, background: '#ddd', borderRadius: 3, overflow: 'hidden' }}>
      <div style={{
        width: `${pct}%`, height: '100%',
        background: color, borderRadius: 3,
        transition: 'width 0.5s',
      }} />
    </div>
  );
}

const levelColor = {
  INFO:    '#4fc3f7',
  WARNING: '#f1c40f',
  ERROR:   '#e74c3c',
};

export default function SubsystemStatus({ telemetry: t, selectedTeamId }) {
  const [logs, setLogs] = useState([]);
  const [subsystemLocks, setSubsystemLocks] = useState({});

  // Use the shared team selection parameter fallback context cleanly
  const targetId = selectedTeamId || 1;

  // Load configuration states from database based on target team reference ID
  const loadSubsystemLocks = useCallback(() => {
    fetchSubsystems(targetId)
      .then(data => {
        const lockMap = {};
        data.forEach(item => {
          // If the status is OFFLINE, it is explicitly locked
          lockMap[item.subsystem] = item.status === 'OFFLINE';
        });
        setSubsystemLocks(lockMap);
      })
      .catch(() => {});
  }, [targetId]);

  // Load logs based on target team reference ID
  const loadLogs = useCallback(() => {
    fetchLogs(targetId)
      .then(data => setLogs(data.slice(0, 20)))
      .catch(() => {});
  }, [targetId]);

  useEffect(() => {
    loadSubsystemLocks();
    loadLogs();
    const id = setInterval(() => {
      loadSubsystemLocks();
      loadLogs();
    }, 5000);
    return () => clearInterval(id);
  }, [loadLogs, loadSubsystemLocks]);

  function formatTime(ts) {
    if (!ts) return '--';
    return new Date(ts).toLocaleTimeString('en-GB', { hour12: false });
  }

  if (!t) return (
    <div style={{ color: 'rgba(255,255,255,0.5)', padding: 40, textAlign: 'center' }}>
      Waiting for telemetry...
    </div>
  );

  const upH = Math.floor((t.cdhs_uptime || 86400) / 3600);
  const upM = Math.floor(((t.cdhs_uptime || 86400) % 3600) / 60);

  // Helper component with stronger blur filters applied
  const LockedCard = ({ title, children, subsystemKey }) => {
    // CRITICAL: If there is no entry in database yet, default it to TRUE (Locked)
    const isLocked = subsystemLocks[subsystemKey] !== false;

    return (
      <div style={C.card}>
        {isLocked && (
          <div style={C.lockedOverlay}>
            <span style={{ fontSize: 26 }}>🔒</span>
            <span style={{ fontSize: 14, fontWeight: 700, marginTop: 8, color: '#111' }}>Locked by Instructor</span>
            <span style={{ fontSize: 11, color: '#555', marginTop: 2 }}>Build this subsystem module to unlock</span>
          </div>
        )}
        <div style={{ 
          fontSize: 15, 
          fontWeight: 700, 
          marginBottom: 14, 
          filter: isLocked ? 'blur(12px)' : 'none', // Enhanced to mirror matching blur values
          opacity: isLocked ? 0.05 : 1 
        }}>
          {title}
        </div>
        <div style={{ 
          filter: isLocked ? 'blur(12px)' : 'none', // Enhanced to mirror matching blur values
          opacity: isLocked ? 0.05 : 1,
          pointerEvents: isLocked ? 'none' : 'auto' 
        }}>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

      {/* CDHS */}
      <LockedCard title="CDHS — Command & Data Handling" subsystemKey="CDHS">
        <Row label="Board status"  value={t.board_status ?? 'Nominal'} color="var(--green)" />
        <Row label="Uptime"        value={`${upH}h ${upM}m`} />
        <Row label="Last command"  value="IMG_CAPTURE" />
      </LockedCard>

      {/* EPS */}
      <LockedCard title="EPS — Power System" subsystemKey="EPS">
        <Row label="Voltage" value={`${t.battery_voltage?.toFixed(2)} V`} />
        <Row label="Current" value={`${t.current?.toFixed(2)} A`} />
        <Row label="Battery" value={`${t.battery_percentage}%`} />
        <div style={{ padding: '6px 0' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Battery level</span>
          <Bar pct={t.battery_percentage} />
        </div>
      </LockedCard>

      {/* ADCS */}
      <LockedCard title="ADCS — Attitude Control" subsystemKey="ADCS">
        <Row label="Orientation"     value="Nadir pointing" />
        <Row label="IMU accel X/Y/Z" value={`${t.imu_x?.toFixed(2)}/${t.imu_y?.toFixed(2)}/${t.imu_z?.toFixed(2)}`} />
        <Row label="Reaction wheel"  value={`${t.reaction_wheel_speed} RPM`} />
      </LockedCard>

      {/* COMMS */}
      <LockedCard title="COMMS — Communications" subsystemKey="COMMS">
        <Row label="Packets received" value={t.packets_received} />
        <Row label="Signal strength"  value={`${t.signal_strength?.toFixed(1)} dBm`} />
        <Row label="Link status"      value={t.link_status ?? 'Active'} color="var(--green)" />
      </LockedCard>

      {/* PAYLOAD */}
      <LockedCard title="Payload" subsystemKey="PAYLOAD">
        <Row label="Temperature" value={`${t.temperature?.toFixed(1)} °C`} />
        <Row label="Humidity"    value={`${t.humidity}%`} />
        <Row label="Light sensor" value={`${t.light} lux`} />
        <Row label="Camera"      value="Streaming" color="var(--accent2)" />
      </LockedCard>

      {/* SYSTEM LOGS — bound to COMMS lock layer */}
      <div style={{ ...C.card, maxHeight: 320, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
        {subsystemLocks['COMMS'] !== false && (
          <div style={C.lockedOverlay}>
            <span style={{ fontSize: 22 }}>🔒</span>
            <span style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: '#111' }}>Locked by Instructor</span>
          </div>
        )}
        
        <div style={{ filter: subsystemLocks['COMMS'] !== false ? 'blur(12px)' : 'none', opacity: subsystemLocks['COMMS'] !== false ? 0.05 : 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 14, flexShrink: 0,
          }}>
            <div style={{ fontSize: 15, fontWeight: 700 }}>System Logs</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>
              live · {logs.length} events
            </div>
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {logs.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 0' }}>
                No logs yet. POST to /missions/1/logs to add events.
              </div>
            ) : (
              logs.map((log, i) => (
                <div key={log.id ?? i} style={{
                  display: 'flex', gap: 8, padding: '6px 0',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                  alignItems: 'baseline',
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', minWidth: 64, flexShrink: 0 }}>
                    {formatTime(log.timestamp)}
                  </span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700, color: levelColor[log.level] ?? '#aaa', minWidth: 52, flexShrink: 0 }}>
                    [{log.level}]
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-dark)', lineHeight: 1.4 }}>
                    {log.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}