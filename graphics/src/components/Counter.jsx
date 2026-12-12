// A big number rolling from one value to another, with motion blur while fast.
// Props: from, to, prefix ("KSh "), suffix ("%"), label ("BACK IN HISTORY"),
//        startFrame, countFrames, separators (true for money, false for years).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Scene} from '../Scene';
import {big, label as labelStyle, accentText, prog, easeInOutCubic, fitSize, pop} from '../theme';

const fmt = (n, sep) => (sep ? Math.round(n).toLocaleString('en-US') : String(Math.round(n)));

export const Counter = ({
  from = 2026,
  to = 1453,
  prefix = '',
  suffix = '',
  label = 'BACK IN HISTORY',
  startFrame = 3,
  countFrames = 30,
  separators = false,
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, startFrame, countFrames, easeInOutCubic);
  const pPrev = prog(frame - 1, startFrame, countFrames, easeInOutCubic);
  const value = from + (to - from) * p;
  const speed = Math.abs(p - pPrev) * Math.abs(to - from);
  const blur = Math.min(10, speed / 8);
  const text = `${prefix}${fmt(value, separators)}${suffix}`;
  const finalText = `${prefix}${fmt(to, separators)}${suffix}`;
  const size = fitSize(finalText.length > text.length ? finalText : text, 920, 300, 0.7);
  const done = p >= 0.999;
  return (
    <Scene>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 220}}>
        {label ? <div style={{...labelStyle, fontSize: 36, marginBottom: 30, ...pop(frame, 1)}}>{label}</div> : null}
        <div
          style={{
            ...big,
            ...accentText,
            fontSize: size,
            fontVariantNumeric: 'tabular-nums',
            filter: `blur(${blur}px) drop-shadow(0 0 ${done ? 40 : 16}px rgba(236,72,153,0.35))`,
            transform: `scale(${done ? 1 + 0.04 * Math.max(0, 1 - (frame - startFrame - countFrames) / 8) : 1})`,
          }}
        >
          {text}
        </div>
      </AbsoluteFill>
    </Scene>
  );
};
