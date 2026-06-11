import React, { useEffect, useState } from 'react';
import { fetchMissions } from '../api/telemetry';

const C = {
  card: {
    background: 'var(--bg-card)', borderRadius: 10,
    padding: '18px 22px', border: '1px solid #ddd',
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

function BigCard({ label, value, unit }) {
  return (
    <div style={{ ...C.card, flex: 1 }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 32, fontWeight: 700, color: 'var(--text-dark)' }}>
        {value} <span style={{ fontSize: 14, color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>{unit}</span>
      </div>
    </div>
  );
}

export default function MissionOverview({ telemetry: t }) {
  const [missions, setMissions] = useState([]);

  useEffect(() => {
    fetchMissions().then(setMissions).catch(() => {});
  }, []);

  const mission = missions[0];

  const groundStations = [
    { name: 'Dubai GS', frames: 482 },
    { name: 'SatNOGS-EU-01', frames: 341 },
    { name: 'Abu Dhabi GS', frames: 298 },
    { name: 'SatNOGS-US-12', frames: 211 },
    { name: 'Sharjah SAT GS', frames: 189 },
  ];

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

      {/* Row 2 — big metrics */}
      <div style={{ display: 'flex', gap: 16 }}>
        <BigCard label="Altitude" value={(549.8 + (Math.random() * 0.4 - 0.2)).toFixed(1)} unit="Km" />
        <BigCard label="Inclination" value="97.5" unit="deg" />
        <BigCard label="Velocity" value="7.6" unit="Km/s" />
      </div>

      {/* Row 3 — attitude + payload + solar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div style={{ ...C.card, gridRow: 'span 1' }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Attitude</div>
          <Row label="Pitch" value={`${t?.pitch?.toFixed(1) ?? '+2.4'}°`} mono />
          <Row label="Roll"  value={`${t?.roll?.toFixed(1)  ?? '-0.8'}°`} mono />
          <Row label="Yaw"   value={`${t?.yaw?.toFixed(1)   ?? '+1.1'}°`} mono />
          <Row label="Mode"  value="Nadir lock" />
        </div>

        <div style={{ ...C.card, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>Payload Power State</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700 }}>ON</div>
        </div>

        <div style={{ ...C.card, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>Solar Array Current</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700 }}>
            {t?.current?.toFixed(2) ?? '2.68'} <span style={{ fontSize: 14, color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>A</span>
          </div>
        </div>
      </div>

      {/* Row 4 — GPS + last frame + leaderboard */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div style={{ ...C.card, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>GPS Power State</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 700 }}>ON · 6 sats</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ ...C.card, flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>Last Frame Rcvd By</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700 }}>Dubai GS</div>
          </div>
          <div style={{ ...C.card, flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>Last Frame (UTC)</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700 }}>{t?.mission_time ?? '--:--:--'}</div>
          </div>
        </div>

        <div style={C.card}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 500 }}>Ground Stations Leaderboard By Observed Frames</div>
          {groundStations.map((gs, i) => (
            <div key={gs.name} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '6px 0', borderBottom: i < groundStations.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
            }}>
              <span style={{ width: 16, fontSize: 12, color: 'var(--text-muted)' }}>{i + 1}</span>
              <span style={{ flex: 1, fontSize: 13 }}>{gs.name}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>{gs.frames} frames</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}