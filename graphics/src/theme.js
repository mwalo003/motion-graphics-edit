// Max's motion-graphics design system. Change colours here and every graphic follows.
import {continueRender, delayRender, staticFile, Easing, interpolate} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  bgCentre: '#1B1F4A',
  bgEdge: '#07081A',
  glow: '#6B3FD6',
  white: '#FFFFFF',
  dim: 'rgba(255,255,255,0.6)',
  accentA: '#8B5CF6',
  accentB: '#EC4899',
  card: 'rgba(20,24,51,0.85)',
  cardBorder: 'rgba(255,255,255,0.12)',
  good: '#34D399',
};

export const ACCENT = `linear-gradient(90deg, ${C.accentA}, ${C.accentB})`;
export const FONT = 'Montserrat, sans-serif';

// Safe area: keep content inside x 80-1000, y 220-1400 (1400-1560 is left for captions).
export const SAFE = {left: 80, right: 1000, top: 220, bottom: 1400};

// Fonts load once per page; rendering waits until they are ready.
const fontHandle = delayRender('Loading Montserrat');
Promise.all(
  [600, 700, 800, 900].map((w) =>
    new FontFace('Montserrat', `url(${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)}) format('woff2')`, {
      weight: String(w),
    })
      .load()
      .then((f) => document.fonts.add(f)),
  ),
)
  .then(() => continueRender(fontHandle))
  .catch((e) => {
    console.error('Font load failed', e);
    continueRender(fontHandle);
  });

export const easeOutBack = Easing.out(Easing.back(1.7));
export const easeInOutCubic = Easing.inOut(Easing.cubic);

// 0 -> 1 between two frames with an easing, clamped.
export const prog = (frame, start, dur, easing = easeInOutCubic) =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

// Pop-in used for labels, pills and ticks: scale 0.6 -> 1 with overshoot, fade in.
export const pop = (frame, start, dur = 9) => {
  const p = prog(frame, start, dur, easeOutBack);
  const o = prog(frame, start, Math.ceil(dur / 2), Easing.linear);
  return {transform: `scale(${0.6 + 0.4 * p})`, opacity: o};
};

export const accentText = {
  background: ACCENT,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

export const label = {
  fontFamily: FONT,
  fontWeight: 700,
  fontSize: 30,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: C.dim,
};

export const big = {
  fontFamily: FONT,
  fontWeight: 900,
  color: C.white,
  letterSpacing: '-0.02em',
  textTransform: 'uppercase',
  lineHeight: 0.95,
};

export const pill = {
  background: C.card,
  border: `1px solid ${C.cardBorder}`,
  borderRadius: 24,
  padding: '18px 30px',
  fontFamily: FONT,
  fontWeight: 800,
  fontSize: 34,
  color: C.white,
  textTransform: 'uppercase',
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
};

// Font size so a line of uppercase Montserrat Black fits a width.
export const fitSize = (text, maxWidth, maxSize, ratio = 0.78) =>
  Math.min(maxSize, Math.floor(maxWidth / (Math.max(1, String(text).length) * ratio)));
