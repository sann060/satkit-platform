import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import MissionOverview from './pages/MissionOverview';
import LiveTelemetry from './pages/LiveTelemetry';
import SubsystemStatus from './pages/SubsystemStatus';
import TeamProgress from './pages/TeamProgress';
import { fetchSimulatedTelemetry } from './api/telemetry';



export default function App() {
  const [activePage, setActivePage] = useState('mission');
  const [telemetry, setTelemetry] = useState(null);
  const [history, setHistory] = useState([]);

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
      <div style={{ position: 'relative', zIndex: 10 }}>
        <Sidebar activePage={activePage} setActivePage={setActivePage} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-main)', overflow: 'hidden' }}>
        <TopBar battery={telemetry?.battery_percentage} />
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {pages[activePage]}
        </div>
      </div>
    </div>
  );
}