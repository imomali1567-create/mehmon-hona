import React from 'react';
import { Moon, Sun } from 'lucide-react';

/**
 * Atmospheric ripple & glowing sun/moon morph overlay that plays
 * whenever the user switches between dark and light mode.
 */
export default function ThemeCurtain({ transition }) {
  if (!transition) return null;

  const isToLight = transition.target === 'light';

  return (
    <div className="theme-curtain" aria-hidden="true">
      <div
        className={`theme-curtain-orb ${isToLight ? 'to-light' : 'to-dark'}`}
        style={{ left: `${transition.x}px`, top: `${transition.y}px` }}
      />
      <div className={`theme-curtain-icon ${isToLight ? 'to-light' : 'to-dark'}`}>
        {isToLight ? <Sun size={38} strokeWidth={1.8} /> : <Moon size={36} strokeWidth={1.8} />}
      </div>
    </div>
  );
}
