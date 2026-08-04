import React, { useState } from 'react';

const C = {
  container: { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d1117', fontFamily: 'var(--sans, sans-serif)' },
  loginBox: { background: '#111625', padding: '40px 32px', borderRadius: '12px', border: '1px solid #1f293d', width: '100%', maxWidth: '400px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' },
  title: { color: '#ffffff', fontSize: '24px', fontWeight: 700, marginBottom: '6px', textAlign: 'center' },
  subtitle: { color: '#8b949e', fontSize: '13px', marginBottom: '24px', textAlign: 'center' },
  label: { display: 'block', fontSize: '11px', fontWeight: '600', color: '#58a6ff', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #30363d', backgroundColor: '#0d1117', color: '#ffffff', fontSize: '14px', marginBottom: '18px', outline: 'none' },
  submitBtn: { width: '100%', padding: '12px', borderRadius: '6px', border: 'none', backgroundColor: '#238636', color: '#ffffff', fontWeight: '700', fontSize: '14px', cursor: 'pointer', transition: 'background 0.2s' },
  errorMsg: { padding: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', borderRadius: '6px', marginBottom: '16px', fontSize: '12px', fontWeight: '500', textAlign: 'center' }
};

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('http://localhost:8000/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (response.ok) {
        const userDto = await response.json();
        
        // Ensure only an admin can unlock access to this view layer state
        if (userDto.role && userDto.role.toUpperCase() === 'ADMIN') {
          onLoginSuccess();
        } else {
          setError('Access Denied: This credential profile lacks Admin authorization privileges.');
        }
      } else {
        setError('Authentication failed. Please verify your login credentials.');
      }
    } catch (err) {
      setError('Unable to link with security authentication engine server.');
    }
  };

  return (
    <div style={C.container}>
      <form onSubmit={handleSubmit} style={C.loginBox}>
        <h3 style={C.title}>SatKit Terminal Gateway</h3>
        <p style={C.subtitle}>Provide administrative security access credentials to log in.</p>

        {error && <div style={C.errorMsg}>{error}</div>}

        <label style={C.label}>Admin Username</label>
        <input 
          type="text" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          style={C.input} 
          required 
          placeholder="e.g., instructor_root"
        />

        <label style={C.label}>Access Password</label>
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          style={C.input} 
          required 
          placeholder="••••••••"
        />

        <button type="submit" style={C.submitBtn}>
          Authenticate Node
        </button>
      </form>
    </div>
  );
}