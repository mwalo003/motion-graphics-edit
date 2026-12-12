// Hook or end title: 1-3 lines in white boxes, popping in one after another.
// Props: lines [..], accent [line indexes in blue], y (top), stagger, size.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, envelope} from '../../clean';

export const TitleBox = ({lines = ['I wrote an MC script.', "I didn't use it."], accent = [1], y = 250, stagger = 5, size = 64}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: y, opacity: env.out}}>
      {lines.map((t, i) => {
        const p = back(f, i * stagger, 9);
        return (
          <div
            key={i}
            style={{
              background: CL.card,
              borderRadius: 14,
              padding: `${size * 0.16}px ${size * 0.38}px`,
              marginTop: i ? 10 : 0,
              boxShadow: CL.shadow,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: size,
              letterSpacing: '-0.01em',
              color: accent.includes(i) ? CL.accent : CL.ink,
              transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + 0.15 * p})`,
              opacity: Math.min(1, p * 1.6),
              whiteSpace: 'nowrap',
            }}
          >
            {t}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
