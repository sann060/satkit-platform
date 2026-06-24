import React, { useState, useEffect } from 'react';
import { fetchSubsystems } from '../api/telemetry';

const subsystems = ['EPS', 'CDHS', 'ADCS', 'COMMS', 'PAYLOAD'];

const C = {
  container: { maxWidth: '800px', margin: '0 auto', fontFamily: 'var(--sans, sans-serif)', textAlign: 'left', color: '#e2e8f0', padding: '10px 0' },
  headerTitle: { fontSize: '26px', fontWeight: 700, color: '#ffffff', marginBottom: '4px', letterSpacing: '-0.5px' },
  headerDesc: { fontSize: '13px', color: '#94a3b8', marginBottom: '32px' },
  selectorContainer: { display: 'flex', alignItems: 'center', gap: '14px', background: '#111625', padding: '14px 20px', borderRadius: '12px', border: '1px solid #1f293d', marginBottom: '32px' },
  label: { fontSize: '12px', fontWeight: '600', color: '#58a6ff', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' },
  selectWrapper: { position: 'relative', flex: 1 },
  customSelect: {
    width: '100%', padding: '10px 40px 10px 16px', borderRadius: '8px', border: '1px solid #2d3748',
    backgroundColor: '#0d1117', color: '#ffffff', fontSize: '14px', fontWeight: '500', cursor: 'pointer', outline: 'none', appearance: 'none',
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%238b949e' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center', backgroundSize: '14px'
  },
  cardGrid: { display: 'flex', flexDirection: 'column', gap: '14px' },
  subsystemCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', background: '#111625', borderRadius: '12px', border: '1px solid #1f293d' },
  subsystemName: { fontSize: '15px', fontWeight: '600', color: '#ffffff' },
  statusBadge: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '600', marginTop: '6px' },
  actionBtn: { padding: '9px 18px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'all 0.15s ease' }
};

export default function AdminDashboard({ selectedTeamId, onTeamChange }) {
  const [teams, setTeams] = useState([]);
  const [lockStates, setLockStates] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('http://localhost:8080/missions')
      .then(res => res.json())
      .then(data => {
        setTeams(data);
        // If no global team is selected yet, initialize with the first team discovered
        if (data && data.length > 0 && !selectedTeamId) {
          onTeamChange(data[0].id);
        }
      })
      .catch(err => console.error('Error loading classroom teams:', err));
  }, [selectedTeamId, onTeamChange]);

  useEffect(() => {
    if (!selectedTeamId) return;
    setLoading(true);
    fetchSubsystems(selectedTeamId)
      .then(data => {
        const stateMap = {};
        data.forEach(item => { stateMap[item.subsystem] = item.status === 'OFFLINE'; });
        setLockStates(stateMap);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedTeamId]);

  const handleToggleLock = async (subsystemName, isCurrentlyLocked) => {
    if (!selectedTeamId) return;
    const nextStatus = isCurrentlyLocked ? 'NOMINAL' : 'OFFLINE';
    
    try {
      const response = await fetch(
        `http://localhost:8080/missions/${selectedTeamId}/subsystems/toggle?name=${subsystemName}&status=${nextStatus}`,
        { method: 'PUT' }
      );
      if (response.ok) {
        setLockStates(prev => ({ ...prev, [subsystemName]: !isCurrentlyLocked }));
        setMessage(`Updated dynamic permissions for ${subsystemName}.`);
        setTimeout(() => setMessage(''), 2500);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={C.container}>
      <h2 style={C.headerTitle}>SatKit Module Control Center</h2>
      <p style={C.headerDesc}>Toggle view availability parameters across dynamic terminal nodes.</p>

      <div style={C.selectorContainer}>
        <label style={C.label}>Workshop Team :</label>
        <div style={C.selectWrapper}>
          <select 
            value={selectedTeamId || ''} 
            onChange={(e) => onTeamChange(Number(e.target.value))} 
            style={C.customSelect}
          >
            {teams.map(t => (
              <option key={t.id} value={t.id} style={{ background: '#0d1117', color: '#fff' }}>
                {t.teamName ? t.teamName : `Session Hub ${t.id}`} — {t.name ?? 'Satellite Core'} (ID: {t.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {message && (
        <div style={{ padding: '10px 14px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', color: '#38bdf8', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', fontWeight: '500' }}>
          {message}
        </div>
      )}

      {loading ? (
        <div style={{ color: '#94a3b8', fontFamily: 'var(--mono)', textAlign: 'center', padding: '20px' }}>Polling target metrics...</div>
      ) : (
        <div style={C.cardGrid}>
          {subsystems.map(sub => {
            const isLocked = lockStates[sub] !== false;
            return (
              <div key={sub} style={C.subsystemCard}>
                <div>
                  <div style={C.subsystemName}>{sub} Subsystem</div>
                  <div style={{ ...C.statusBadge, color: isLocked ? '#ef4444' : '#22c55e' }}>
                    <span>●</span> {isLocked ? 'HIDDEN FROM STUDENT DASHBOARD' : 'ACTIVE ON STUDENT DASHBOARD'}
                  </div>
                </div>
                <button
                  onClick={() => handleToggleLock(sub, isLocked)}
                  style={{ ...C.actionBtn, backgroundColor: isLocked ? '#238636' : '#da3637', color: '#fff' }}
                >
                  {isLocked ? '🔓 Authorize Stream' : '🔒 Terminate Stream'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}