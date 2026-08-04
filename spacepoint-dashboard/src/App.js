import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import SatelliteTerminal from './components/SatelliteTerminal';
import MissionOverview from './pages/MissionOverview';
import LiveTelemetry from './pages/LiveTelemetry';
import SubsystemStatus from './pages/SubsystemStatus';
import TeamProgress from './pages/TeamProgress';
import { fetchSimulatedTelemetry } from './api/telemetry';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

export default function App() {
  const [activePage, setActivePage] = useState('mission');
  const [previousPage, setPreviousPage] = useState('mission');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState(null); // High priority shared team selector
  const [telemetry, setTelemetry] = useState(null);
  const [history, setHistory] = useState([]);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false); 

  const poll = useCallback(async () => {
    try {
      const data = await fetchSimulatedTelemetry();
      setTelemetry(data);
      setHistory(prev => {
        const next = [...prev, { ...data, _t: new Date().toLocaleTimeString('en-GB', { hour12: false }) }];
        return next.slice(-10);
      });
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    poll();
    const id = setInterval(poll, 2000);
    return () => clearInterval(id);
  }, [poll]);

  // Pass selectedTeamId as an override prop to keep all screens on the same group selection context
  const pages = {
    mission:    <MissionOverview telemetry={telemetry} selectedTeamId={selectedTeamId} />,
    telemetry:  <LiveTelemetry history={history} selectedTeamId={selectedTeamId} />,
    subsystems: <SubsystemStatus telemetry={telemetry} selectedTeamId={selectedTeamId} />,
    team:       <TeamProgress telemetry={telemetry} selectedTeamId={selectedTeamId} />,
    admin:      isAdminAuthenticated ? (
                  <AdminDashboard selectedTeamId={selectedTeamId} onTeamChange={setSelectedTeamId} />
                ) : (
                  <Login onLoginSuccess={() => setIsAdminAuthenticated(true)} />
                )
  };

  const handleToggleAdmin = () => {
    if (activePage === 'admin') {
      setActivePage(previousPage);
    } else {
      setPreviousPage(activePage);
      setActivePage('admin');
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <div style={{ position: 'relative', zIndex: 10 }}>
        <Sidebar 
          activePage={activePage} 
          setActivePage={(page) => {
            setActivePage(page);
            if (page !== 'admin') setPreviousPage(page);
          }} 
        />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-main)', overflow: 'hidden', position: 'relative' }}>
        <TopBar battery={telemetry?.battery_percentage} />
        
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, paddingBottom: isTerminalOpen ? '260px' : '24px', transition: 'padding-bottom 0.2s ease-in-out' }}>
          {pages[activePage]}
        </div>

        <button
          onClick={handleToggleAdmin}
          style={{
            position: 'fixed', bottom: isTerminalOpen ? '310px' : '80px', right: '25px', padding: '10px 14px', borderRadius: '20px',
            backgroundColor: activePage === 'admin' ? '#58a6ff' : '#238636', color: '#fff', border: 'none', cursor: 'pointer',
            fontSize: '12px', fontWeight: 'bold', boxShadow: '0 4px 14px rgba(0,0,0,0.3)', zIndex: 1000, transition: 'all 0.2s ease-in-out'
          }}
        >
          {activePage === 'admin' ? '👁️ View Student Screen' : '🛠️ Open Admin Panel'}
        </button>

        {isTerminalOpen && (
          <div style={{ position: 'fixed', bottom: 0, right: 0, left: '260px', height: '240px', zIndex: 999 }}>
            <SatelliteTerminal />
          </div>
        )}

        <button onClick={() => setIsTerminalOpen(!isTerminalOpen)} style={{ position: 'fixed', bottom: isTerminalOpen ? '255px' : '25px', right: '25px', width: '45px', height: '45px', borderRadius: '50%', backgroundColor: isTerminalOpen ? '#f85149' : '#58a6ff', color: '#ffffff', border: 'none', cursor: 'pointer', boxShadow: '0 4px 14px rgba(0,0,0,0.4)', zIndex: 1000, fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s ease-in-out' }} title="Toggle Spacecraft Uplink Terminal">
          {isTerminalOpen ? '✕' : '>_'}
        </button>
      </div>
    </div>
  );
}