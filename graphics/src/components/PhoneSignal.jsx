// Generic phone (no brand) with a notification card and a signal wave.
// mode "signal": one clean card and a smooth wave. mode "noise": many jittered cards and a messy wave.
// Props: mode, title, accentWord, app, message.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {Scene} from '../Scene';
import {C, FONT, big, accentText, prog, pop, easeOutBack} from '../theme';

const PX = 300;
const PY = 300;
const PW = 480;
const PH = 900;

const Card = ({x, y, w, app, msg, style}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      borderRadius: 26,
      padding: '20px 24px',
      background: 'rgba(36,40,82,0.92)',
      border: `1px solid ${C.cardBorder}`,
      boxShadow: '0 14px 40px rgba(0,0,0,0.5)',
      fontFamily: FONT,
      ...style,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8}}>
      <div style={{width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg, ${C.accentA}, ${C.accentB})`}} />
      <div style={{fontWeight: 700, fontSize: 22, letterSpacing: '0.08em', color: C.dim}}>{app}</div>
    </div>
    <div style={{fontWeight: 700, fontSize: 28, color: C.white, lineHeight: 1.2}}>{msg}</div>
  </div>
);

export const PhoneSignal = ({mode = 'signal', title = 'SIGNAL', accentWord = 'SIGNAL', app = 'MESSAGE', message = 'New order received'}) => {
  const frame = useCurrentFrame();
  const noise = mode === 'noise';
  const slide = prog(frame, 6, 10, easeOutBack);
  const parts = accentWord && title.includes(accentWord) ? title.split(accentWord) : [title];
  const wave = [];
  for (let x = 0; x <= PW - 80; x += 6) {
    const t = x / 40 - frame / 4;
    let y = Math.sin(t) * 40;
    if (noise) y = Math.sin(t * 1.7) * 25 + (random(`w${x}-${Math.floor(frame / 2)}`) - 0.5) * 70;
    wave.push(`${x === 0 ? 'M' : 'L'} ${PX + 40 + x} ${PY + 640 + y * prog(frame, 4, 10)}`);
  }
  const noiseCards = noise
    ? Array.from({length: 5}, (_, i) => ({
        x: PX + 30 + (random(`nx${i}`) - 0.5) * 60 + Math.sin(frame / 3 + i) * 6,
        y: PY + 150 + i * 70 + Math.cos(frame / 4 + i) * 6,
        at: 4 + i * 3,
        blur: 1 + (i % 3) * 2,
      }))
    : [];
  return (
    <Scene glowX={60}>
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: PX - 16,
            top: PY - 16,
            width: PW + 32,
            height: PH + 32,
            borderRadius: 78,
            background: 'linear-gradient(135deg, #D9DBF5, #5A5E90 45%, #C9CCEB)',
            boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
          }}
        />
        <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 64, background: 'linear-gradient(180deg, #121535, #07081A)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: PW / 2 - 70, top: 22, width: 140, height: 36, borderRadius: 18, background: '#000'}} />
          <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 84, color: 'rgba(255,255,255,0.85)'}}>9:41</div>
        </div>
        {noiseCards.map((c, i) => (
          <Card
            key={i}
            x={c.x}
            y={c.y}
            w={PW - 60}
            app="ALERT"
            msg="You have 12 new updates"
            style={{filter: `blur(${c.blur}px)`, opacity: 0.75 * prog(frame, c.at, 4), transform: `rotate(${(random(`r${i}`) - 0.5) * 8}deg)`}}
          />
        ))}
        <Card
          x={PX + 30}
          y={PY + 200 + (noise ? 220 : 0)}
          w={PW - 60}
          app={app}
          msg={message}
          style={{transform: `translateY(${(1 - slide) * -120}px)`, opacity: Math.min(1, slide * 1.5)}}
        />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="waveGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={C.accentA} />
              <stop offset="100%" stopColor={C.accentB} />
            </linearGradient>
            <filter id="waveGlow">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>
          <path d={wave.join(' ')} fill="none" stroke="url(#waveGrad)" strokeWidth={10} filter="url(#waveGlow)" opacity={0.8} />
          <path d={wave.join(' ')} fill="none" stroke="url(#waveGrad)" strokeWidth={6} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', top: PY + PH + 50, width: '100%', textAlign: 'center', ...big, fontSize: 120, ...pop(frame, 3, 10)}}>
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
