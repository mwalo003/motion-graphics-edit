// One or two big words slamming in. Props:
//   lines: ["SIGNAL", "VS NOISE"]   accent: [1] (which lines get the gradient)
//   label: optional small label above.  stagger: frames between lines.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Scene} from '../Scene';
import {big, label as labelStyle, accentText, prog, easeOutBack, fitSize} from '../theme';

export const KeywordSlam = ({lines = ['SIGNAL', 'VS NOISE'], accent = [1], label = '', stagger = 4}) => {
  const frame = useCurrentFrame();
  return (
    <Scene>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 220}}>
        {label ? (
          <div style={{...labelStyle, fontSize: 34, marginBottom: 28, opacity: prog(frame, 2, 6)}}>{label}</div>
        ) : null}
        {lines.map((line, i) => {
          const p = prog(frame, i * stagger, 7, easeOutBack);
          const size = fitSize(line, 900, 190);
          return (
            <div
              key={i}
              style={{
                ...big,
                ...(accent.includes(i) ? accentText : {}),
                fontSize: size,
                transform: `scale(${1.3 - 0.3 * p})`,
                opacity: Math.min(1, p * 2),
                filter: `drop-shadow(0 0 ${30 * p}px rgba(139,92,246,0.35))`,
                padding: '0 10px',
                textAlign: 'center',
              }}
            >
              {line}
            </div>
          );
        })}
      </AbsoluteFill>
    </Scene>
  );
};
