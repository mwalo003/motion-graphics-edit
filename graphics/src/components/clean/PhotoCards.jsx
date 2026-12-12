// B-roll photos as white-bordered cards that tilt in (CSS 3D) and stack above the speaker.
// Props: photos [{src, at, x, y, w, ratio, rot}], label, labelAt.
// src is a file in public/ (use staticFile names, e.g. "photos/a.jpg"); ratio = height / width.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, ease, envelope} from '../../clean';

export const PhotoCards = ({photos = [], label = '', labelAt = 0}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames);
  return (
    <AbsoluteFill style={{perspective: 1400, opacity: env.out}}>
      {photos.map((p, i) => {
        const k = back(f, p.at, 12);
        const o = ease(f, p.at, 5);
        const drift = Math.sin((f + i * 20) / 40) * 4;
        const h = p.w * (p.ratio || 0.75);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              width: p.w,
              height: h,
              padding: 12,
              background: '#fff',
              borderRadius: 14,
              boxShadow: CL.shadow,
              opacity: o,
              transform: `translateY(${(1 - k) * 90 + drift}px) rotateX(${(1 - k) * 35}deg) rotateZ(${(p.rot || 0) + (1 - k) * 10}deg) scale(${0.8 + 0.2 * k})`,
              transformOrigin: '50% 100%',
            }}
          >
            <Img src={staticFile(p.src)} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6, display: 'block'}} />
          </div>
        );
      })}
      {label ? (
        <div
          style={{
            position: 'absolute',
            top: 222,
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: CL.card,
              borderRadius: 999,
              padding: '10px 26px',
              boxShadow: CL.shadow,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '0.06em',
              color: CL.ink,
              transform: `scale(${0.7 + 0.3 * back(f, labelAt, 9)})`,
              opacity: ease(f, labelAt, 5),
            }}
          >
            <span style={{color: CL.accent}}>●</span> {label}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
