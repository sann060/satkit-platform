import React, { useEffect, useRef } from 'react';

export default function SatelliteView({ telemetry }) {
  const iframeRef = useRef(null);

  // Send data into the sandbox whenever the telemetry state drifts or updates
  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow && telemetry) {
      // Safely pass the data object down across the frame threshold
      iframeRef.current.contentWindow.postMessage(telemetry, '*');
    }
  }, [telemetry]);

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '400px', position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid #1f293d' }}>
      
      {/* Absolute HUD Indicator Text overlay */}
      <div style={{ position: 'absolute', top: '15px', left: '15px', zIndex: 5, fontFamily: 'monospace', color: '#64ffda', fontSize: '11px', pointerEvents: 'none', textAlign: 'left' }}>
        <div>SYSTEM: SANDBOXED ORIENTATION ATTITUDE MATRIX</div>
        <div style={{ color: '#8892b0', marginTop: '4px' }}>
          PITCH: {telemetry?.pitch?.toFixed(1) || '0.0'}° | ROLL: {telemetry?.roll?.toFixed(1) || '0.0'}° | YAW: {telemetry?.yaw?.toFixed(1) || '0.0'}°
        </div>
      </div>

      {/* The Isolated Iframe Window targeting the file inside your public folder */}
      <iframe
        ref={iframeRef}
        src="/satellite-sandbox.html"
        title="SpacePoint 3D Viewport"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      />
    </div>
  );
}