// Alarm clock with spinning hands and a big number. Props: value ("18"), unit ("HOURS"), label, ring (shake).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Scene} from '../Scene';
import {C, big, label as labelStyle, accentText, prog, pop} from '../theme';

const CX = 540;
const CY = 720;
const R = 250;

export const Clock = ({value = '18', unit = 'HOURS', label = '', ring = true}) => {
  const frame = useCurrentFrame();
  const shake = ring ? Math.sin(frame * 2.2) * 3 * Math.max(0, 1 - frame / 40) : 0;
  const minuteDeg = frame * 14;
  const hourDeg = 120 + frame * 1.2;
  return (
    <Scene glowX={65}>
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="clkRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F0F1FF" />
              <stop offset="45%" stopColor="#7A7EB0" />
              <stop offset="100%" stopColor="#D6D8F4" />
            </linearGradient>
            <radialGradient id="clkFace" cx="45%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#2B3070" />
              <stop offset="100%" stopColor="#0C0E28" />
            </radialGradient>
            <linearGradient id="clkHand" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={C.accentA} />
              <stop offset="100%" stopColor={C.accentB} />
            </linearGradient>
            <filter id="clkShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity="0.6" />
            </filter>
          </defs>
          <g transform={`rotate(${shake} ${CX} ${CY + R})`}>
            {[-1, 1].map((s) => (
              <g key={s} transform={`rotate(${s * 38} ${CX} ${CY})`}>
                <path d={`M ${CX - 95} ${CY - R - 20} A 95 95 0 0 1 ${CX + 95} ${CY - R - 20} Z`} fill="url(#clkRim)" filter="url(#clkShadow)" />
                <rect x={CX - 12} y={CY - R - 30} width={24} height={30} fill="#8A8EB8" />
              </g>
            ))}
            <line x1={CX - 150} y1={CY + R - 10} x2={CX - 210} y2={CY + R + 70} stroke="#9EA2CC" strokeWidth={22} strokeLinecap="round" />
            <line x1={CX + 150} y1={CY + R - 10} x2={CX + 210} y2={CY + R + 70} stroke="#9EA2CC" strokeWidth={22} strokeLinecap="round" />
            <circle cx={CX} cy={CY} r={R + 28} fill="url(#clkRim)" filter="url(#clkShadow)" />
            <circle cx={CX} cy={CY} r={R} fill="url(#clkFace)" />
            {Array.from({length: 12}, (_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              const r1 = R - 28;
              const r2 = R - (i % 3 === 0 ? 70 : 48);
              return (
                <line
                  key={i}
                  x1={CX + r1 * Math.sin(a)}
                  y1={CY - r1 * Math.cos(a)}
                  x2={CX + r2 * Math.sin(a)}
                  y2={CY - r2 * Math.cos(a)}
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth={i % 3 === 0 ? 9 : 4}
                  strokeLinecap="round"
                />
              );
            })}
            <g transform={`rotate(${hourDeg} ${CX} ${CY})`}>
              <rect x={CX - 9} y={CY - 130} width={18} height={150} rx={9} fill="#F3F4FF" />
            </g>
            <g transform={`rotate(${minuteDeg} ${CX} ${CY})`}>
              <rect x={CX - 6} y={CY - 200} width={12} height={225} rx={6} fill="url(#clkHand)" />
            </g>
            <circle cx={CX} cy={CY} r={20} fill="#F3F4FF" />
            <circle cx={CX} cy={CY} r={8} fill={C.accentB} />
          </g>
        </svg>
        <div style={{position: 'absolute', top: CY + R + 110, width: '100%', textAlign: 'center', ...pop(frame, 3, 10)}}>
          <span style={{...big, ...accentText, fontSize: 200}}>{value}</span>
          <span style={{...big, fontSize: 110, marginLeft: 24}}>{unit}</span>
        </div>
        {label ? (
          <div style={{position: 'absolute', top: CY + R + 340, width: '100%', textAlign: 'center'}}>
            <span style={{...labelStyle, fontSize: 34, display: 'inline-block', ...pop(frame, 6)}}>{label}</span>
          </div>
        ) : null}
      </AbsoluteFill>
    </Scene>
  );
};
