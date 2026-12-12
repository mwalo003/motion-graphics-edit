// Every graphic sits inside <Scene>: background, purple glow, vignette, grain,
// the 5-frame pop-in at the start and a 3-frame fade at the end.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, random} from 'remotion';
import {C, W, H, easeOutBack, prog} from './theme';

const Grain = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`grain-${frame}`) * 1000);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.03, mixBlendMode: 'overlay'}}>
      <filter id={`n${frame}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#n${frame})`} />
    </svg>
  );
};

export const Scene = ({children, glowX = 30, glowY = 35}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const enter = prog(frame, 0, 5, easeOutBack);
  const fadeOut = interpolate(frame, [durationInFrames - 3, durationInFrames - 1], [1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Slow drift of the glow so static frames still feel alive.
  const gx = glowX + Math.sin(frame / 45) * 4;
  const gy = glowY + Math.cos(frame / 60) * 3;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, ${C.bgCentre} 0%, ${C.bgEdge} 75%)`, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${gx}% ${gy}%, ${C.glow}59 0%, transparent 45%)`,
        }}
      />
      <AbsoluteFill
        style={{
          transform: `scale(${0.94 + 0.06 * enter})`,
          opacity: Math.min(1, enter * 1.4) * fadeOut,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Grain />
    </AbsoluteFill>
  );
};
