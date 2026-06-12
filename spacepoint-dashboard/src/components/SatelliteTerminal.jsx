import React, { useState, useRef, useEffect } from 'react';

const SatelliteTerminal = () => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { text: 'SYSTEM: SATKIT GROUND STATION UPLINK DISPATCHED // LINE NOMINAL', type: 'system' },
    { text: 'SYSTEM: READY FOR TELECOMMAND PAYLOADS. TYPE "HELP" FOR COMMAND SUITE.', type: 'system' },
  ]);
  
  const terminalEndRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSendCommand = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Split input to handle arguments (e.g., "UPDATE_BEACON 5 TEST")
    const rawInput = input.trim();
    const parts = rawInput.split(' ');
    const baseCmd = parts[0].toUpperCase();
    
    // Add what the user typed to the log view
    setHistory(prev => [...prev, { text: `operator@groundstation:~$ ${rawInput}`, type: 'user' }]);
    setInput('');

    // Simulate space link transmission latency (400ms delay)
    setTimeout(async () => {
      try {
        // Send the full raw input sentence directly to the Spring Boot backend
        const response = await fetch('http://localhost:8080/simulated/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: rawInput }),
        });

        const data = await response.json();

        // Append the backend response using the proper styles returned
        setHistory(prev => [...prev, { 
          text: `[${data.timestamp}] ${data.message}`, 
          type: data.success ? 'success' : 'error' 
        }]);

      } catch (error) {
        setHistory(prev => [...prev, { text: 'CRITICAL: LINK ERR - LINK IS UNSTABLE OR BACKEND DISCONNECTED', type: 'error' }]);
      }
    }, 400);
  };

  return (
    <div style={styles.terminalContainer}>
      {/* Log Output Stream View */}
      <div style={styles.terminalBody}>
        {history.map((log, index) => (
          <div key={index} style={{ ...styles.line, ...styles[log.type] }}>
            {log.text}
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      {/* Clean Command Input Entry Bar */}
      <form onSubmit={handleSendCommand} style={styles.inputArea}>
        <span style={styles.prompt}>$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={styles.inputField}
          placeholder="Type HELP or inject telecommand payload instruction..."
          autoFocus
        />
      </form>
    </div>
  );
};

const styles = {
  // Flat container blending seamlessly with your dark theme layout frame
  terminalContainer: { 
    backgroundColor: '#0a0d14', 
    borderTop: '1px solid #1f293d', 
    fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace', 
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 -8px 24px rgba(0, 0, 0, 0.4)'
  },
  // Spacers and padding configured to optimize screen real estate
  terminalBody: { 
    padding: '20px 24px', 
    flex: 1,
    overflowY: 'auto', 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '8px', 
    textAlign: 'left' 
  },
  line: { 
    fontSize: '13px', 
    letterSpacing: '0.3px',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap' 
  },
  // Professional monitoring log color rules
  user: { color: '#8892b0' },
  system: { color: '#64ffda', opacity: 0.85 },
  success: { color: '#4caf50', fontWeight: '500' },
  error: { color: '#ff5252', fontWeight: '500' },
  
  // Flat input bar spanning horizontally across the layout
  inputArea: { 
    display: 'flex', 
    alignItems: 'center', 
    padding: '14px 24px', 
    backgroundColor: '#07090e', 
    borderTop: '1px solid #1f293d' 
  },
  prompt: { 
    color: '#64ffda', 
    marginRight: '12px', 
    fontWeight: 'bold',
    fontSize: '15px'
  },
  inputField: { 
    flex: 1, 
    backgroundColor: 'transparent', 
    border: 'none', 
    color: '#ffffff', 
    fontFamily: 'inherit', 
    fontSize: '14px', 
    outline: 'none',
    letterSpacing: '0.5px'
  }
};

export default SatelliteTerminal;