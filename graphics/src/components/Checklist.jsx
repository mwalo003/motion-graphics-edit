// Clipboard checklist. Each tick draws in on its word.
// Props: title ("3 THINGS"), accentWord (part of title to colour, e.g. "3"), items [..],
//        tickAt [frames], label.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, big, accentText, prog, pop, pill} from '../theme';
import {Scene} from '../Scene';

const BOARD = {x: 190, y: 520, w: 700, h: 800};

export const Checklist = ({title = '3 THINGS', accentWord = '3', items = ['Know your number', 'Track it daily', 'Fix one thing'], tickAt}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const n = items.length;
  const ticks = tickAt || items.map((_, i) => 8 + Math.round((i * (durationInFrames - 16)) / n));
  const done = ticks.filter((t) => frame >= t + 4).length;
  const rowH = Math.min(190, 640 / n);
  // Rows are centred on the paper (paper runs from BOARD.y+70 to BOARD.y+BOARD.h-30).
  const firstRow = BOARD.y + 70 + (BOARD.h - 100 - n * rowH) / 2 + rowH / 2;
  const parts = accentWord && title.includes(accentWord) ? title.split(accentWord) : [title];
  const rowFont = Math.min(46, Math.floor(480 / (Math.max(...items.map((t) => t.length)) * 0.6)));
  return (
    <Scene glowX={70}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', ...big, fontSize: 130}}>
          {parts.length > 1 ? (
            <>
              {parts[0]}
              <span style={accentText}>{accentWord}</span>
              {parts[1]}
            </>
          ) : (
            title
          )}
        </div>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="clipMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E4E6FA" />
              <stop offset="55%" stopColor="#8A8EB8" />
              <stop offset="100%" stopColor="#C9CCEB" />
            </linearGradient>
            <linearGradient id="board" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2A2F63" />
              <stop offset="100%" stopColor="#151839" />
            </linearGradient>
            <linearGradient id="tickGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={C.accentA} />
              <stop offset="100%" stopColor={C.accentB} />
            </linearGradient>
            <filter id="boardShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="24" stdDeviation="24" floodColor="#000" floodOpacity="0.55" />
            </filter>
          </defs>
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={36} fill="url(#board)" filter="url(#boardShadow)" />
          <rect x={BOARD.x + 30} y={BOARD.y + 70} width={BOARD.w - 60} height={BOARD.h - 100} rx={18} fill="#F4F2FA" />
          <rect x={540 - 120} y={BOARD.y - 34} width={240} height={86} rx={22} fill="url(#clipMetal)" />
          <rect x={540 - 52} y={BOARD.y - 54} width={104} height={44} rx={22} fill="none" stroke="url(#clipMetal)" strokeWidth={14} />
          {items.map((_, i) => {
            const y = firstRow + i * rowH;
            const p = prog(frame, ticks[i], 8);
            const len = 120;
            return (
              <g key={i}>
                <rect x={BOARD.x + 80} y={y - 34} width={68} height={68} rx={16} fill={p > 0 ? '#EDE7FF' : '#fff'} stroke="#C8C3DE" strokeWidth={4} />
                <path
                  d={`M ${BOARD.x + 92} ${y} L ${BOARD.x + 110} ${y + 20} L ${BOARD.x + 140} ${y - 26}`}
                  fill="none"
                  stroke="url(#tickGrad)"
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - p)}
                />
              </g>
            );
          })}
        </svg>
        {items.map((t, i) => {
          const y = firstRow + i * rowH;
          const p = prog(frame, ticks[i], 8);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: BOARD.x + 180,
                top: y - rowFont * 0.62,
                width: BOARD.w - 230,
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: rowFont,
                color: p > 0.5 ? '#1B1F4A' : '#6E6A86',
                textTransform: 'uppercase',
                letterSpacing: '-0.01em',
                lineHeight: 1.15,
              }}
            >
              {t}
            </div>
          );
        })}
        <div style={{position: 'absolute', top: BOARD.y + BOARD.h + 30, width: '100%', textAlign: 'center'}}>
          <span style={{...pill, display: 'inline-block', ...pop(frame, 6)}}>
            <span style={done === n ? accentText : {}}>
              {done}/{n} DONE
            </span>
          </span>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};
