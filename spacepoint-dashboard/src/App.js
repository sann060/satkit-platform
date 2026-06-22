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

export default function App() {
  const [activePage, setActivePage] = useState('mission');
  const [telemetry, setTelemetry] = useState(null);
  const [history, setHistory] = useState([]);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false); // Global tracking for CLI tray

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

  const pages = {
    mission:    <MissionOverview telemetry={telemetry} />,
    telemetry:  <LiveTelemetry history={history} />,
    subsystems: <SubsystemStatus telemetry={telemetry} />,
    team:       <TeamProgress telemetry={telemetry} />,
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar navigation */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <Sidebar activePage={activePage} setActivePage={setActivePage} />
      </div>

      {/* Main Display Area */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        background: 'var(--bg-main)', 
        overflow: 'hidden',
        position: 'relative'
      }}>
        <TopBar battery={telemetry?.battery_percentage} />
        
        {/* Scrollable Content Container */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: 24,
          // When terminal is open, this padding protects graphs from being clipped or blocked
          paddingBottom: isTerminalOpen ? '260px' : '24px',
          transition: 'padding-bottom 0.2s ease-in-out'
        }}>
          {pages[activePage]}
        </div>

        {/* Global Floating Terminal Drawer */}
        {isTerminalOpen && (
          <div style={{
            position: 'fixed',
            bottom: 0,
            right: 0,
            left: '260px', // Matches standard width to stay inline with Sidebar
            height: '240px',
            zIndex: 999,
          }}>
            <SatelliteTerminal />
          </div>
        )}

        {/* Floating Command Button (Bottom Right) */}
        <button 
          onClick={() => setIsTerminalOpen(!isTerminalOpen)}
          style={{
            position: 'fixed',
            bottom: isTerminalOpen ? '255px' : '25px', // Animates upward gracefully when terminal shows
            right: '25px',
            width: '45px',
            height: '45px',
            borderRadius: '50%',
            backgroundColor: isTerminalOpen ? '#f85149' : '#58a6ff',
            color: '#ffffff',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
            zIndex: 1000,
            fontSize: '18px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease-in-out'
          }}
          title="Toggle Spacecraft Uplink Terminal"
        >
          {isTerminalOpen ? '✕' : '>_'}
        </button>
      </div>
    </div>
  );
}