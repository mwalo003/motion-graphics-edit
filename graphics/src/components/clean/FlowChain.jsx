// Step chain that builds one node per spoken step: 1 -> 2 -> 3 -> FINAL.
// Props: nodes [{label, at, final}], y, scale (shrink a long chain to stay inside x 80-1000). Word labels (more than 2 characters) get a pill shape and smaller text.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CL, FONT, back, ease, envelope} from '../../clean';

export const FlowChain = ({nodes = [], y = 330, scale = 1}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const env = envelope(f, durationInFrames);
  return (
    <AbsoluteFill style={{opacity: env.out}}>
      <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `scale(${scale})`, transformOrigin: 'center top'}}>
        {nodes.map((n, i) => {
          const p = back(f, n.at, 10);
          const arrow = i > 0 ? ease(f, n.at - 3, 6) : 0;
          const word = !n.final && String(n.label).length > 2;
          return (
            <React.Fragment key={i}>
              {i > 0 ? (
                <svg width="74" height="40" viewBox="0 0 74 40" style={{margin: '0 4px', opacity: arrow > 0.02 ? 1 : 0, filter: 'drop-shadow(0 4px 8px rgba(15,23,42,0.3))'}}>
                  <path d={`M4 20 L${4 + 56 * arrow} 20`} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
                  {arrow > 0.9 ? <path d="M50 8 L64 20 L50 32" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
                </svg>
              ) : null}
              <div
                style={{
                  minWidth: n.final || word ? 0 : 124,
                  height: word || n.final ? 96 : 124,
                  borderRadius: 999,
                  padding: n.final || word ? '0 30px' : 0,
                  background: n.final ? CL.accent : CL.card,
                  boxShadow: CL.shadow,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: n.final || word ? 38 : 58,
                  color: n.final ? '#fff' : word ? CL.ink : CL.accent,
                  transform: `scale(${0.5 + 0.5 * p})`,
                  opacity: Math.min(1, p * 1.6),
                  whiteSpace: 'nowrap',
                }}
              >
                {n.label}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
