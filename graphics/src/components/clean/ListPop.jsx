// Numbered list that builds one pill per spoken item (checklist pop).
// Earlier items sit dimmed; the active item is bright with a blue number.
// Props: items [{n, text, at}] (at = frame the pill pops in; <= 0 means already there),
//        active (index of the highlighted item; or follow=true to light the latest item that has popped), y (top), size (font px), align ('center' | 'left'), x (left edge when align=left).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, ease, envelope} from '../../clean';

export const ListPop = ({items = [], active = 0, follow = false, y = 230, size = 36, align = 'center', x = 90, header = ''}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames, 8, 7);
  const hp = back(f, 0, 9);
  if (follow) active = items.reduce((k, it, i) => (it.at <= f ? i : k), 0);
  return (
    <AbsoluteFill style={{opacity: env.out}}>
      <div
        style={{
          position: 'absolute',
          top: y,
          left: align === 'left' ? x : 0,
          width: align === 'left' ? 'auto' : '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: align === 'left' ? 'flex-start' : 'center',
          gap: Math.round(size * 0.34),
        }}
      >
        {header ? (
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: Math.round(size * 0.72),
              letterSpacing: '0.08em',
              color: CL.accent,
              background: CL.card,
              borderRadius: 999,
              padding: `${Math.round(size * 0.16)}px ${Math.round(size * 0.5)}px`,
              boxShadow: CL.shadow,
              opacity: Math.min(1, hp * 1.5),
              transform: `translateY(${(1 - hp) * 14}px)`,
            }}
          >
            {header}
          </div>
        ) : null}
        {items.map((it, i) => {
          const p = it.at <= 0 ? back(f, 0, 9) : back(f, it.at, 10);
          const on = i === active;
          const lit = on ? ease(f, Math.max(0, it.at), 6) : 0;
          const d = size * 1.62;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: Math.round(size * 0.42),
                background: CL.card,
                border: `1px solid ${CL.border}`,
                borderRadius: 999,
                padding: `${Math.round(size * 0.2)}px ${Math.round(size * 0.8)}px ${Math.round(size * 0.2)}px ${Math.round(size * 0.22)}px`,
                boxShadow: CL.shadow,
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: size,
                color: CL.ink,
                whiteSpace: 'nowrap',
                transform: `translateX(${(1 - p) * -140}px) scale(${(0.86 + 0.14 * p) * (on ? 1 : 0.93)})`,
                transformOrigin: align === 'left' ? 'left center' : 'center',
                opacity: Math.min(1, p * 1.5) * (on ? 1 : 0.62),
              }}
            >
              <div
                style={{
                  width: d,
                  height: d,
                  borderRadius: 999,
                  background: on ? CL.accent : '#E2E8F0',
                  color: on ? '#fff' : CL.sub,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: size * 0.95,
                  transform: `scale(${1 + 0.12 * Math.sin(Math.PI * lit)})`,
                }}
              >
                {it.n}
              </div>
              {it.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
