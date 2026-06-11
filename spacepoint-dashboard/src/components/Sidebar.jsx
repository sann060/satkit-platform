import React from 'react';

const items = [
  { key: 'mission',    label: 'Mission Overview' },
  { key: 'telemetry',  label: 'Live Telemetry' },
  { key: 'subsystems', label: 'Subsystem Status' },
  { key: 'team',       label: 'Team Progress' },

];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <div style={{
      width: 200, background: 'var(--bg-sidebar)', height: '100vh',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      borderRight: '1px solid var(--border)', paddingTop: 52,
    }}>
      {items.map(item => (
        <div
          key={item.key}
          onClick={() => setActivePage(item.key)}
          style={{
            padding: '13px 20px',
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: activePage === item.key ? 600 : 400,
            color: activePage === item.key ? 'var(--accent)' : 'rgba(255,255,255,0.55)',
            borderLeft: activePage === item.key ? '3px solid var(--accent)' : '3px solid transparent',
            transition: 'all 0.15s',
            letterSpacing: 0.2,
          }}
          onMouseEnter={e => {
            if (activePage !== item.key) e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
          }}
          onMouseLeave={e => {
            if (activePage !== item.key) e.currentTarget.style.color = 'rgba(255,255,255,0.55)';
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
}