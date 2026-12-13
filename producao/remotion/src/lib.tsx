import React from 'react';
export const FONT = '"Inter Display","Inter","Helvetica Neue",Helvetica,Arial,sans-serif';
export const BLUE = '#1540E6';
export const E = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inq: (t: number) => t * t * t,
  back: (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  soft: (t: number) => t * t * (3 - 2 * t),
};
export const prog = (f: number, a: number, b: number, ease: (t: number) => number = E.out) => ease(Math.min(1, Math.max(0, (f - a) / (b - a))));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Abs: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => <div style={{position: 'absolute', ...style}}>{children}</div>;
