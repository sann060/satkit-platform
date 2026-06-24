import React, { useEffect, useState, useCallback } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, LineElement, PointElement,
  LinearScale, CategoryScale, Tooltip, Filler
} from 'chart.js';
import SatelliteView from '../components/SatelliteView';
import { fetchMissions, fetchSubsystems } from '../api/telemetry';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler);

const C = {
  lockedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(255, 255, 255, 0.85)', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', alignItems: 'center', zIndex: 10, backdropFilter: 'blur(4px)'
  }
};

function TelemetryChart({ title, data, labels, color, unit, isLocked }) {
  const last = data.length > 0 ? data[data.length - 1] : null;
  return (
    <div style={{
      background: 'var(--bg-card)', borderRadius: 10,
      border: '1px solid #1f293d', overflow: 'hidden',
      display: 'flex', gap: 0, position: 'relative'
    }}>
      {/* Absolute Lock Overlay */}
      {isLocked && (
        <div style={C.lockedOverlay}>
          <span style={{ fontSize: 20 }}>🔒</span>
          <span style={{ fontSize: 13, fontWeight: 700, marginTop: 4, color: '#111' }}>Telemetry Locked</span>
        </div>
      )}

      <div style={{
        width: 180, padding: '24px 20px', display: 'flex',
        flexDirection: 'column', justifyContent: 'center', flexShrink: 0,
        borderRight: '1px solid #1f293d',
        filter: isLocked ? 'blur(12px)' : 'none',
        opacity: isLocked ? 0.1 : 1
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8 }}>{title}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 26, fontWeight: 700, color }}>
          {last != null ? Number(last).toFixed(2) : '--'}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{unit}</div>
      </div>
      <div style={{ 
        flex: 1, padding: '12px 16px 8px', height: 140,
        filter: isLocked ? 'blur(12px)' : 'none',
        opacity: isLocked ? 0.05 : 1,
        pointerEvents: isLocked ? 'none' : 'auto'
      }}>
        <Line
          data={{
            labels,
            datasets: [{
              data,
              borderColor: color,
              backgroundColor: color + '11',
              borderWidth: 2,
              pointRadius: (ctx) => ctx.dataIndex === data.length - 1 ? 5 : 0,
              pointBackgroundColor: color,
              tension: 0.4,
              fill: true,
            }]
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#999', maxTicksLimit: 6 } },
              y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10 }, color: '#999' } }
            }
          }}
        />
      </div>
    </div>
  );
}

export default function LiveTelemetry({ history = [] }) {
  const [subsystemLocks, setSubsystemLocks] = useState({});
  const [missionId, setMissionId] = useState(null);

  const labels = history.map((_, i) => `T-${history.length - 1 - i}`);
  const latestTelemetry = history.length > 0 ? history[history.length - 1] : { pitch: 0, roll: 0, yaw: 0 };

  // 1. Fetch first mission configuration
  useEffect(() => {
    fetchMissions()
      .then(m => { if (m && m.length > 0) setMissionId(m[0].id); })
      .catch(() => {});
  }, []);

  // 2. Poll lock parameters from database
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

  const charts = [
    { title: 'Battery Voltage', key: 'battery_voltage', color: '#4fc3f7', unit: 'Volts (V)', system: 'EPS' },
    { title: 'Battery Current', key: 'current',         color: '#2ecc71', unit: 'Amperes (A)', system: 'EPS' },
    { title: 'Panel Temp',      key: 'panel_temp',       color: '#f39c12', unit: '°C',          system: 'PAYLOAD' },
    { title: 'System Temp',     key: 'temperature',      color: '#9b59b6', unit: '°C',          system: 'PAYLOAD' },
  ];

  const isAdcsLocked = subsystemLocks['ADCS'] !== false; // Default to locked state

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, textAlign: 'left' }}>
      
      {/* 1. TOP BLOCK: 3D Satellite Viewport linked to ADCS */}
      <div>
        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 12 }}>
          Real-Time Spacecraft Attitude Monitor
        </div>
        <div style={{ height: '400px', width: '100%', position: 'relative', border: '1px solid #1f293d', borderRadius: 10, overflow: 'hidden' }}>
          {isAdcsLocked && (
            <div style={C.lockedOverlay}>
              <span style={{ fontSize: 32 }}>🔒</span>
              <span style={{ fontSize: 15, fontWeight: 700, marginTop: 10, color: '#111' }}>ADCS Attitude Monitor Offline</span>
              <span style={{ fontSize: 12, color: '#555', marginTop: 4 }}>Complete the ADCS module connection to unlock 3D tracking telemetry</span>
            </div>
          )}
          <div style={{ 
            height: '100%', width: '100%',
            filter: isAdcsLocked ? 'blur(16px)' : 'none',
            opacity: isAdcsLocked ? 0.1 : 1,
            pointerEvents: isAdcsLocked ? 'none' : 'auto'
          }}>
            <SatelliteView telemetry={latestTelemetry} />
          </div>
        </div>
      </div>

      {/* 2. BOTTOM BLOCK: Streaming Graphs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 4 }}>
          Subsystem Telemetry Logs
        </div>
        {charts.map(c => {
          const numericDataSeries = history.map(h => h && h[c.key] != null ? Number(h[c.key]) : 0);
          const isChartLocked = subsystemLocks[c.system] !== false; // Default to locked state

          return (
            <TelemetryChart
              key={c.key}
              title={c.title}
              data={numericDataSeries}
              labels={labels}
              color={c.color}
              unit={c.unit}
              isLocked={isChartLocked}
            />
          );
        })}
      </div>

    </div>
  );
}