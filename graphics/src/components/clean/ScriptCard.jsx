// A script page that writes itself, optionally stamped.
// Props: title, lineAt [frames each line draws], stampAt (frame or null), stamp text, x, y, w.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, ease, envelope} from '../../clean';

const WIDTHS = [0.92, 0.78, 0.88, 0.64, 0.9, 0.7, 0.84, 0.5];

export const ScriptCard = ({title = 'MC SCRIPT', lineAt = [6, 12, 18, 24, 30, 36, 42, 48], stampAt = null, stamp = 'NOT USED', x = 90, y = 250, w = 400}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames, 10);
  const h = w * 1.3;
  const s = stampAt == null ? 0 : back(f, stampAt, 8);
  const shake = stampAt != null && f >= stampAt + 6 && f < stampAt + 12 ? Math.sin(f * 3) * 3 : 0;
  return (
    <AbsoluteFill style={{perspective: 1400, opacity: env.out}}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          background: '#fff',
          borderRadius: 16,
          boxShadow: CL.shadow,
          padding: '34px 36px',
          transform: `translateX(${shake}px) translateY(${(1 - env.in) * 80}px) rotateY(${(1 - env.in) * -30}deg) rotateZ(-3deg)`,
          opacity: Math.min(1, env.in * 1.5),
          fontFamily: FONT,
        }}
      >
        <div style={{fontWeight: 800, fontSize: 34, color: CL.ink, letterSpacing: '0.04em'}}>{title}</div>
        <div style={{height: 4, width: 70, background: CL.accent, borderRadius: 2, margin: '12px 0 26px'}} />
        {WIDTHS.map((wd, i) => {
          const p = ease(f, lineAt[i] ?? 9999, 8);
          return <div key={i} style={{height: 14, borderRadius: 7, background: CL.line, marginBottom: 20, width: `${wd * 100 * p}%`}} />;
        })}
        {stampAt != null ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '52%',
              transform: `translate(-50%, -50%) rotate(-14deg) scale(${2.2 - 1.2 * s})`,
              opacity: Math.min(1, s * 2),
              border: `8px solid ${CL.bad}`,
              borderRadius: 14,
              padding: '10px 22px',
              color: CL.bad,
              fontWeight: 900,
              fontSize: 64,
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              background: 'rgba(255,255,255,0.75)',
            }}
          >
            {stamp}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
