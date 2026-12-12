// Wrong way vs right way: pills with a cross and a tick. When the good pill lands,
// the bad one dims and gets struck through.
// Props: rows [{text, good, at, strikeAt}], y. A bad row with strikeAt is struck through at that frame and stays bright
// (use it for 'not this' points); without strikeAt it dims when the first good row lands.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, ease, envelope} from '../../clean';

const Icon = ({good}) => (
  <svg width="54" height="54" viewBox="0 0 54 54">
    <circle cx="27" cy="27" r="27" fill={good ? CL.accent : CL.bad} />
    {good ? (
      <path d="M15 28 L23 36 L39 19" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M18 18 L36 36 M36 18 L18 36" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    )}
  </svg>
);

export const PillCompare = ({rows = [], y = 300}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames);
  const goodAt = Math.min(...rows.filter((r) => r.good).map((r) => r.at), 99999);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: y, opacity: env.out}}>
      {rows.map((r, i) => {
        const p = back(f, r.at, 10);
        const own = r.strikeAt != null;
        const dim = !r.good ? ease(f, own ? r.strikeAt : goodAt + 4, 8) : 0;
        const fade = own ? 0.15 : 0.45;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              marginBottom: 22,
              background: CL.card,
              borderRadius: 999,
              padding: '14px 34px 14px 16px',
              boxShadow: CL.shadow,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 44,
              color: CL.ink,
              letterSpacing: '0.01em',
              transform: `translateX(${(1 - p) * (i % 2 ? 160 : -160)}px) scale(${(0.85 + 0.15 * p) * (1 - 0.08 * dim)})`,
              opacity: Math.min(1, p * 1.5) * (1 - fade * dim),
              position: 'relative',
              whiteSpace: 'nowrap',
            }}
          >
            <Icon good={r.good} />
            <span style={{position: 'relative'}}>
              {r.text}
              {!r.good ? (
                <span style={{position: 'absolute', left: 0, top: '52%', height: 6, borderRadius: 3, background: CL.bad, width: `${100 * dim}%`}} />
              ) : null}
            </span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
