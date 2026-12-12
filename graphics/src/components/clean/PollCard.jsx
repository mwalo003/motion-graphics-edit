// Comment prompt: a white card with a question and two options that pop in on their words.
// Props: header, question, options [{text, at}], y.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, ease, envelope} from '../../clean';

export const PollCard = ({header = 'TELL ME IN THE COMMENTS', question = 'Which one are you?', options = [], y = 250}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames, 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: y, perspective: 1400, opacity: env.out}}>
      <div
        style={{
          width: 760,
          background: CL.card,
          borderRadius: 28,
          boxShadow: CL.shadow,
          padding: '30px 34px 16px',
          fontFamily: FONT,
          transform: `translateY(${(1 - env.in) * 70}px) rotateX(${(1 - env.in) * 25}deg)`,
          opacity: Math.min(1, env.in * 1.5),
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 14, color: CL.accent, fontWeight: 800, fontSize: 26, letterSpacing: '0.08em'}}>
          <svg width="34" height="34" viewBox="0 0 34 34">
            <path d="M5 6 h24 a3 3 0 0 1 3 3 v13 a3 3 0 0 1 -3 3 h-13 l-7 6 v-6 h-4 a3 3 0 0 1 -3 -3 v-13 a3 3 0 0 1 3 -3 z" fill={CL.accent} />
          </svg>
          {header}
        </div>
        <div style={{fontWeight: 800, fontSize: 48, color: CL.ink, margin: '14px 0 22px'}}>{question}</div>
        {options.map((o, i) => {
          const p = back(f, o.at, 10);
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                border: `3px solid ${i === options.length - 1 ? CL.accent : CL.line}`,
                background: i === options.length - 1 ? CL.accentSoft : '#fff',
                borderRadius: 18,
                padding: '18px 22px',
                marginBottom: 16,
                fontWeight: 800,
                fontSize: 40,
                color: CL.ink,
                transform: `translateX(${(1 - p) * 80}px)`,
                opacity: Math.min(1, p * 1.5),
              }}
            >
              <div style={{width: 34, height: 34, borderRadius: 999, border: `4px solid ${i === options.length - 1 ? CL.accent : CL.line}`}} />
              {o.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
