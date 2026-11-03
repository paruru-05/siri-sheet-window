import React from 'react';
import { useEffect, useRef, useState } from 'react';
import type { OrbState } from './registry/lib/orb-state';
import { SiriSheet } from './registry/orbe/siri-sheet/siri-sheet';

declare global {
  interface Window {
    electronAPI?: {
      onToggleListening: (cb: (v: boolean) => void) => void;
      setIgnoreMouse: (ignore: boolean) => void;
    };
  }
}

export default function App() {
  const [state, setState] = useState<OrbState>('idle');
  const [size, setSize] = useState(320);
  const levelRef = useRef<number>(-1);
  const oscRef = useRef<number | null>(null);
  const phaseRef = useRef(0);

  const startOsc = () => {
    if (oscRef.current !== null) return;
    const tick = () => {
      phaseRef.current += 0.08;
      levelRef.current = 0.35 + 0.3 * Math.sin(phaseRef.current) + 0.1 * Math.sin(phaseRef.current * 2.3);
      oscRef.current = requestAnimationFrame(tick);
    };
    oscRef.current = requestAnimationFrame(tick);
  };

  const stopOsc = () => {
    if (oscRef.current !== null) cancelAnimationFrame(oscRef.current);
    oscRef.current = null;
    levelRef.current = -1;
  };

  useEffect(() => {
    const onResize = () => setSize(Math.max(64, Math.min(window.innerWidth, window.innerHeight)));
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code !== 'KeyR') return;
      if (e.type === 'keydown' && !e.repeat) {
        setState('listening');
        startOsc();
      } else if (e.type === 'keyup') {
        setState('idle');
        stopOsc();
      }
    };
    window.addEventListener('keydown', handler);
    window.addEventListener('keyup', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      window.removeEventListener('keyup', handler);
    };
  }, []);

  useEffect(() => {
    if (!window.electronAPI) return;
    window.electronAPI.onToggleListening((listening) => {
      if (listening) {
        setState('listening');
        startOsc();
      } else {
        setState('idle');
        stopOsc();
      }
    });
  }, []);

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'transparent',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 24, WebkitAppRegion: 'drag' } as React.CSSProperties} />
      <SiriSheet state={state} size={size} speed={1} levelRef={levelRef} />
    </div>
  );
}
