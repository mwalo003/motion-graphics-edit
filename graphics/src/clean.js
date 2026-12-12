// Clean style (default): white cards, one blue accent, soft shadows. Effects are transparent
// overlays that sit on top of the footage, so they render as PNG sequences with alpha.
import {interpolate, Easing} from 'remotion';
import {FONT} from './theme';

export {FONT};
export const CL = {
  card: 'rgba(255,255,255,0.97)',
  border: 'rgba(15,23,42,0.08)',
  ink: '#0F172A',
  sub: '#475569',
  line: '#CBD5E1',
  accent: '#2563EB',
  accentSoft: '#DBEAFE',
  bad: '#DC2626',
  badSoft: '#FEE2E2',
  shadow: '0 16px 40px rgba(15,23,42,0.30), 0 2px 6px rgba(15,23,42,0.18)',
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
export const ease = (f, a, d, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, a + Math.max(1, d)], [0, 1], {...clamp, easing: e});
export const back = (f, a, d = 9) => ease(f, a, d, Easing.out(Easing.back(1.6)));

// Whole-effect envelope: in over `inF` frames from 0, out over `outF` frames before the end.
export const envelope = (f, dur, inF = 8, outF = 7) => ({
  in: back(f, 0, inF),
  out: 1 - ease(f, dur - outF, outF, Easing.in(Easing.cubic)),
});

export const box = {
  background: CL.card,
  border: `1px solid ${CL.border}`,
  borderRadius: 18,
  boxShadow: CL.shadow,
  fontFamily: FONT,
  color: CL.ink,
};
