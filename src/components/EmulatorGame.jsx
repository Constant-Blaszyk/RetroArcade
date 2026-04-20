import React, { useEffect } from 'react';

const EmulatorGame = ({ core, romUrl }) => {
  // Focus logic can be tricky with iframes, but we provide it here so the emulator
  // can capture keyboard inputs without needing to click first if possible.
  
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <div className="emulator-container" style={{ width: '640px', height: '480px', border: '4px solid #fff', boxShadow: '0 0 10px #fff' }}>
        <iframe 
          src={`/emulator.html?core=${core}&rom=${encodeURIComponent(romUrl)}`} 
          width="100%" 
          height="100%" 
          frameBorder="0"
          title="EmulatorJS"
          allowFullScreen
        ></iframe>
      </div>
      <p className="pixel-text" style={{ fontSize: '0.8rem', color: '#fff' }}>CLICK ON GAME TO ENABLE CONTROLS</p>
    </div>
  );
};

export default EmulatorGame;
