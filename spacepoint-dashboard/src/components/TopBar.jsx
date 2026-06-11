import React, { useEffect, useState } from 'react';

export default function TopBar({ battery }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toUTCString().slice(17, 25));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '0 24px', height: 52, background: 'var(--bg-sidebar)',
      borderBottom: '1px solid var(--border)', flexShrink: 0,
    }}>
      <div style={{
        fontFamily: 'var(--mono)', fontSize: 13, color: '#e8e8e8',
        background: 'rgba(255,255,255,0.07)', border: '1px solid var(--border)',
        padding: '4px 14px', borderRadius: 20,
      }}>
        UTC: {time}
      </div>

      <div style={{
        fontFamily: 'var(--mono)', fontSize: 13, color: '#e8e8e8',
        background: 'rgba(255,255,255,0.07)', border: '1px solid var(--border)',
        padding: '4px 18px', borderRadius: 20,
      }}>
        Battery: {battery ?? '--'}%
      </div>

      <div style={{
        fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--green)',
        border: '1px solid var(--green)', padding: '4px 18px', borderRadius: 20,
      }}>
        Connected
      </div>
    </div>
  );
}