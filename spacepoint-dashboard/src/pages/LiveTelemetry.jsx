import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, LineElement, PointElement,
  LinearScale, CategoryScale, Tooltip, Filler
} from 'chart.js';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler);

function TelemetryChart({ title, data, labels, color, unit }) {
  const last = data[data.length - 1];
  return (
    <div style={{
      background: 'var(--bg-card)', borderRadius: 10,
      border: '1px solid #ddd', overflow: 'hidden',
      display: 'flex', gap: 0,
    }}>
      <div style={{
        width: 180, padding: '24px 20px', display: 'flex',
        flexDirection: 'column', justifyContent: 'center', flexShrink: 0,
        borderRight: '1px solid rgba(0,0,0,0.07)',
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8 }}>{title}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 26, fontWeight: 700, color }}>
          {last != null ? Number(last).toFixed(2) : '--'}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{unit}</div>
      </div>
      <div style={{ flex: 1, padding: '12px 16px 8px' }}>
        <Line
          data={{
            labels,
            datasets: [{
              data,
              borderColor: color,
              backgroundColor: color + '22',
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
          style={{ height: 140 }}
        />
      </div>
    </div>
  );
}

export default function LiveTelemetry({ history = [] }) {
  const labels = history.map((_, i) => `T-${history.length - 1 - i}`);

  const charts = [
    { title: 'Battery Voltage', key: 'battery_voltage', color: '#4fc3f7', unit: 'Volts (V)' },
    { title: 'Battery Current', key: 'current',         color: '#2ecc71', unit: 'Amperes (A)' },
    { title: 'Panel Temp',      key: 'panel_temp',       color: '#f39c12', unit: '°C' },
    { title: 'System Temp',     key: 'temperature',      color: '#9b59b6', unit: '°C' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {charts.map(c => (
        <TelemetryChart
          key={c.key}
          title={c.title}
          data={history.map(h => h[c.key])}
          labels={labels}
          color={c.color}
          unit={c.unit}
        />
      ))}
    </div>
  );
}