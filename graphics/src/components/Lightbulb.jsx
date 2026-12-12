// Lightbulb that switches on, with label pills popping in around it.
// Props: title, accentWord, labels (up to 4), labelAt [frames], onAt (frame the bulb lights).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Scene} from '../Scene';
import {big, accentText, prog, pop, pill} from '../theme';

const CX = 540;
const CY = 700;
const SPOTS = [
  {left: 70, top: 470},
  {right: 70, top: 560},
  {left: 90, top: 880},
  {right: 80, top: 960},
];

export const Lightbulb = ({title = 'ONE IDEA', accentWord = 'IDEA', labels = ['CHEAP', 'SIMPLE', 'TESTED'], labelAt, onAt = 6}) => {
  const frame = useCurrentFrame();
  const on = prog(frame, onAt, 10);
  const flicker = frame >= onAt && frame < onAt + 6 ? (frame % 2 ? 0.55 : 1) : 1;
  const glow = on * flicker * (1 + 0.04 * Math.sin(frame / 5));
  const at = labelAt || labels.map((_, i) => onAt + 8 + i * 6);
  const parts = accentWord && title.includes(accentWord) ? title.split(accentWord) : [title];
  return (
    <Scene glowX={50} glowY={36}>
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: CX - 380,
            top: CY - 420,
            width: 760,
            height: 760,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(255,214,140,${0.45 * glow}) 0%, rgba(236,72,153,${0.18 * glow}) 40%, transparent 70%)`,
          }}
        />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="glass" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor={`rgba(255,248,225,${0.25 + 0.7 * glow})`} />
              <stop offset="55%" stopColor={`rgba(255,200,120,${0.12 + 0.45 * glow})`} />
              <stop offset="100%" stopColor={`rgba(139,92,246,${0.25 + 0.15 * glow})`} />
            </radialGradient>
            <linearGradient id="screw" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7A7EB0" />
              <stop offset="45%" stopColor="#EEF0FF" />
              <stop offset="100%" stopColor="#6A6E9E" />
            </linearGradient>
            <filter id="fil" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation={6 + 10 * glow} />
            </filter>
          </defs>
          <path
            d={`M ${CX - 110} ${CY + 150} C ${CX - 110} ${CY + 60}, ${CX - 230} ${CY + 10}, ${CX - 230} ${CY - 120}
               A 230 230 0 1 1 ${CX + 230} ${CY - 120}
               C ${CX + 230} ${CY + 10}, ${CX + 110} ${CY + 60}, ${CX + 110} ${CY + 150} Z`}
            fill="url(#glass)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={4}
          />
          <path d={`M ${CX - 150} ${CY - 230} A 190 190 0 0 1 ${CX - 40} ${CY - 320}`} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={12} strokeLinecap="round" />
          <path
            d={`M ${CX - 50} ${CY + 140} L ${CX - 50} ${CY - 40} Q ${CX - 25} ${CY - 90} ${CX} ${CY - 40} Q ${CX + 25} ${CY - 90} ${CX + 50} ${CY - 40} L ${CX + 50} ${CY + 140}`}
            fill="none"
            stroke="#FFE3A3"
            strokeWidth={10}
            filter="url(#fil)"
            opacity={glow}
          />
          <path
            d={`M ${CX - 50} ${CY + 140} L ${CX - 50} ${CY - 40} Q ${CX - 25} ${CY - 90} ${CX} ${CY - 40} Q ${CX + 25} ${CY - 90} ${CX + 50} ${CY - 40} L ${CX + 50} ${CY + 140}`}
            fill="none"
            stroke={glow > 0.2 ? '#FFF6DD' : '#8C88A8'}
            strokeWidth={5}
          />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={CX - 115 + i * 5} y={CY + 155 + i * 34} width={230 - i * 10} height={28} rx={12} fill="url(#screw)" />
          ))}
          <path d={`M ${CX - 70} ${CY + 290} Q ${CX} ${CY + 340} ${CX + 70} ${CY + 290} Z`} fill="#4B4F80" />
        </svg>
        {labels.slice(0, 4).map((t, i) => (
          <div key={i} style={{position: 'absolute', ...SPOTS[i]}}>
            <div style={{...pill, transformOrigin: 'center', ...pop(frame, at[i])}}>{t}</div>
          </div>
        ))}
        <div style={{position: 'absolute', top: 1170, width: '100%', textAlign: 'center', ...big, fontSize: 130, ...pop(frame, onAt + 2, 10)}}>
          {parts.length > 1 ? (
            <>
              {parts[0]}
              <span style={accentText}>{accentWord}</span>
              {parts[1]}
            </>
          ) : (
            title
          )}
        </div>
      </AbsoluteFill>
    </Scene>
  );
};
