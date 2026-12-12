// Huge word meant to sit BEHIND the speaker. Renders only the word (transparent);
// the compositor puts the person back on top using the matte.
// Props: word, y (centre of the word), size, color.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, envelope} from '../../clean';

export const BehindText = ({word = 'FLOW', y = 640, size = 330, color = CL.accent}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames, 10, 8);
  const p = back(f, 0, 12);
  return (
    <AbsoluteFill style={{opacity: env.out}}>
      <div
        style={{
          position: 'absolute',
          top: y - size * 0.62,
          width: '100%',
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size,
          letterSpacing: '-0.03em',
          color,
          lineHeight: 1.1,
          transform: `translateY(${(1 - p) * 60 - f * 0.25}px) scale(${1.15 - 0.15 * p})`,
          opacity: Math.min(1, p * 1.4),
          textShadow: '0 18px 40px rgba(15,23,42,0.25)',
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};
