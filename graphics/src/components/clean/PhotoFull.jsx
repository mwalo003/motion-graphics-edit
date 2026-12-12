// Full-screen B-roll photos with a slow push-in, one after another (opaque).
// Props: photos [{src, at, focusX (0-100), focusY}], label.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {CL, FONT, ease, back} from '../../clean';

export const PhotoFull = ({photos = [], label = ''}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {photos.map((p, i) => {
        const end = i + 1 < photos.length ? photos[i + 1].at : durationInFrames;
        if (f < p.at || f >= end + 4) return null;
        const t = interpolate(f, [p.at, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const s = 1.04 + 0.1 * t;
        return (
          <AbsoluteFill key={i} style={{opacity: i === 0 ? 1 : ease(f, p.at, 4)}}>
            <Img
              src={staticFile(p.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 50}%`,
                transform: `scale(${s})`,
                transformOrigin: `${p.focusX ?? 50}% ${p.focusY ?? 50}%`,
              }}
            />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, transparent 25%, transparent 60%, rgba(0,0,0,0.35) 100%)'}} />
      {label ? (
        <div style={{position: 'absolute', top: 230, width: '100%', display: 'flex', justifyContent: 'center'}}>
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
              transform: `scale(${0.7 + 0.3 * back(f, 2, 9)})`,
              opacity: ease(f, 2, 5),
            }}
          >
            <span style={{color: CL.accent}}>●</span> {label}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
