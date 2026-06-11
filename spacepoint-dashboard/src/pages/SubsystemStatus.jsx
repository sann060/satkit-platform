import React, { useEffect, useState, useCallback } from 'react';
import { fetchMissions, fetchLogs } from '../api/telemetry';

const C = {
  card: { background: 'var(--bg-card)', borderRadius: 10, padding: '20px 24px', border: '1px solid #ddd' },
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

export default function SubsystemStatus({ telemetry: t }) {
  const [logs,           setLogs]           = useState([]);
  const [missionId,      setMissionId]      = useState(null);

  // get the first mission id
  useEffect(() => {
    fetchMissions()
      .then(missions => {
        if (missions && missions.length > 0) {
          setMissionId(missions[0].id);
        }
      })
      .catch(() => {});
  }, []);

  // load logs and keep them fresh every 5 seconds
  const loadLogs = useCallback(() => {
    if (!missionId) return;
    fetchLogs(missionId)
      .then(data => setLogs(data.slice(0, 20)))
      .catch(() => {});
  }, [missionId]);

  useEffect(() => {
    loadLogs();
    const id = setInterval(loadLogs, 5000);
    return () => clearInterval(id);
  }, [loadLogs]);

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

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

      {/* CDHS */}
      <div style={C.card}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>CDHS — Command & Data Handling</div>
        <Row label="Board status"  value={t.board_status ?? 'Nominal'} color="var(--green)" />
        <Row label="Uptime"        value={`${upH}h ${upM}m`} />
        <Row label="Last command"  value="IMG_CAPTURE" />
      </div>

      {/* EPS */}
      <div style={C.card}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>EPS — Power System</div>
        <Row label="Voltage" value={`${t.battery_voltage?.toFixed(2)} V`} />
        <Row label="Current" value={`${t.current?.toFixed(2)} A`} />
        <Row label="Battery" value={`${t.battery_percentage}%`} />
        <div style={{ padding: '6px 0' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Battery level</span>
          <Bar pct={t.battery_percentage} />
        </div>
      </div>

      {/* ADCS */}
      <div style={C.card}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>ADCS — Attitude Control</div>
        <Row label="Orientation"     value="Nadir pointing" />
        <Row label="IMU accel X/Y/Z" value={`${t.imu_x?.toFixed(2)}/${t.imu_y?.toFixed(2)}/${t.imu_z?.toFixed(2)}`} />
        <Row label="Reaction wheel"  value={`${t.reaction_wheel_speed} RPM`} />
      </div>

      {/* COMMS */}
      <div style={C.card}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>COMMS — Communications</div>
        <Row label="Packets received" value={t.packets_received} />
        <Row label="Signal strength"  value={`${t.signal_strength?.toFixed(1)} dBm`} />
        <Row label="Link status"      value={t.link_status ?? 'Active'} color="var(--green)" />
      </div>

      {/* PAYLOAD */}
      <div style={C.card}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Payload</div>
        <Row label="Temperature" value={`${t.temperature?.toFixed(1)} °C`} />
        <Row label="Humidity"    value={`${t.humidity}%`} />
        <Row label="Light sensor" value={`${t.light} lux`} />
        <Row label="Camera"      value="Streaming" color="var(--accent2)" />
      </div>

      {/* SYSTEM LOGS — real data from DB, refreshes every 5s */}
      <div style={{ ...C.card, maxHeight: 320, display: 'flex', flexDirection: 'column' }}>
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
                <span style={{
                  fontFamily: 'var(--mono)', fontSize: 11,
                  color: 'var(--text-muted)', minWidth: 64, flexShrink: 0,
                }}>
                  {formatTime(log.timestamp)}
                </span>
                <span style={{
                  fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700,
                  color: levelColor[log.level] ?? '#aaa',
                  minWidth: 52, flexShrink: 0,
                }}>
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
  );
}