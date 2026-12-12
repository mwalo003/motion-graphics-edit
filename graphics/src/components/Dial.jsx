// A gauge that fills to one value, holds, then to the next (e.g. 55% then 100%).
// Props: values [55, 100], stepAt [frames where each step starts], stepFrames, suffix, label.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene} from '../Scene';
import {C, big, label as labelStyle, accentText, prog, pop} from '../theme';

const SWEEP = 270; // degrees
const START = 135; // degrees, measured clockwise from +x (bottom-left)
const R = 300;
const CX = 540;
const CY = 760;

const polar = (deg, r) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};

export const Dial = ({values = [55, 100], stepAt, stepFrames = 18, suffix = '%', label = 'CAPACITY', max = 100}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const starts = stepAt || values.map((_, i) => 4 + Math.round((i * (durationInFrames - 8)) / values.length));
  let v = 0;
  values.forEach((target, i) => {
    const prev = i === 0 ? 0 : values[i - 1];
    const p = prog(frame, starts[i], stepFrames);
    if (frame >= starts[i]) v = prev + (target - prev) * p;
  });
  const frac = Math.max(0, Math.min(1, v / max));
  const arcLen = (2 * Math.PI * (R - 30) * SWEEP) / 360;
  const needleDeg = START + SWEEP * frac;
  const [ax, ay] = polar(START, R - 30);
  const [bx, by] = polar(START + SWEEP, R - 30);
  const ticks = Array.from({length: 11}, (_, i) => i);
  return (
    <Scene>
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="dialMetal" cx="40%" cy="35%" r="75%">
              <stop offset="0%" stopColor="#3A3F6E" />
              <stop offset="60%" stopColor="#1A1D3D" />
              <stop offset="100%" stopColor="#0B0C22" />
            </radialGradient>
            <linearGradient id="dialRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B9BCE0" />
              <stop offset="50%" stopColor="#4B4F80" />
              <stop offset="100%" stopColor="#D9DBF5" />
            </linearGradient>
            <linearGradient id="dialArc" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor={C.accentA} />
              <stop offset="100%" stopColor={C.accentB} />
            </linearGradient>
            <filter id="dialGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <filter id="dialShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.6" />
            </filter>
          </defs>
          <circle cx={CX} cy={CY} r={R + 26} fill="url(#dialRim)" filter="url(#dialShadow)" />
          <circle cx={CX} cy={CY} r={R + 12} fill="url(#dialMetal)" />
          {ticks.map((i) => {
            const d = START + (SWEEP * i) / 10;
            const [x1, y1] = polar(d, R - 72);
            const [x2, y2] = polar(d, R - (i % 5 === 0 ? 102 : 88));
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.55)" strokeWidth={i % 5 === 0 ? 6 : 3} strokeLinecap="round" />;
          })}
          <path
            d={`M ${ax} ${ay} A ${R - 30} ${R - 30} 0 1 1 ${bx} ${by}`}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={30}
            strokeLinecap="round"
          />
          <path
            d={`M ${ax} ${ay} A ${R - 30} ${R - 30} 0 1 1 ${bx} ${by}`}
            fill="none"
            stroke="url(#dialArc)"
            strokeWidth={30}
            strokeLinecap="round"
            strokeDasharray={`${arcLen * frac} ${arcLen}`}
            filter="url(#dialGlow)"
            opacity={0.9}
          />
          <path
            d={`M ${ax} ${ay} A ${R - 30} ${R - 30} 0 1 1 ${bx} ${by}`}
            fill="none"
            stroke="url(#dialArc)"
            strokeWidth={30}
            strokeLinecap="round"
            strokeDasharray={`${arcLen * frac} ${arcLen}`}
          />
          <g transform={`rotate(${needleDeg} ${CX} ${CY})`} filter="url(#dialShadow)">
            <path d={`M ${CX - 6} ${CY - 14} L ${CX + R - 110} ${CY - 3} L ${CX + R - 110} ${CY + 3} L ${CX - 6} ${CY + 14} Z`} fill="#F3F4FF" />
          </g>
          <circle cx={CX} cy={CY} r={30} fill="url(#dialRim)" />
          <circle cx={CX} cy={CY} r={14} fill="#0B0C22" />
        </svg>
        <div style={{position: 'absolute', top: CY + R + 50, width: '100%', textAlign: 'center'}}>
          <div style={{...big, ...accentText, fontSize: 210, fontVariantNumeric: 'tabular-nums'}}>
            {Math.round(v)}
            {suffix}
          </div>
        </div>
        {label ? (
          <div style={{position: 'absolute', top: CY + R + 275, width: '100%', textAlign: 'center'}}>
            <span style={{...labelStyle, fontSize: 36, display: 'inline-block', ...pop(frame, 2)}}>{label}</span>
          </div>
        ) : null}
      </AbsoluteFill>
    </Scene>
  );
};
