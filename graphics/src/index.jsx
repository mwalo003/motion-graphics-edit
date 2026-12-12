import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {W, H, FPS} from './theme';
import {KeywordSlam} from './components/KeywordSlam';
import {Counter} from './components/Counter';
import {Dial} from './components/Dial';
import {Checklist} from './components/Checklist';
import {Clock} from './components/Clock';
import {Lightbulb} from './components/Lightbulb';
import {PhoneSignal} from './components/PhoneSignal';
import {TitleBox} from './components/clean/TitleBox';
import {PhotoCards} from './components/clean/PhotoCards';
import {PhotoFull} from './components/clean/PhotoFull';
import {ScriptCard} from './components/clean/ScriptCard';
import {PillCompare} from './components/clean/PillCompare';
import {BehindText} from './components/clean/BehindText';
import {FlowChain} from './components/clean/FlowChain';
import {PollCard} from './components/clean/PollCard';
import {ListPop} from './components/clean/ListPop';

// Each graphic type is one composition. Its length comes from props.durationInFrames,
// so every render matches its beat exactly.
// Dark style: full-screen cutaways (opaque). Clean style: overlays rendered with alpha (PNG frames),
// except PhotoFull, which is full-screen and opaque.
export const GRAPHICS = {
  KeywordSlam, Counter, Dial, Checklist, Clock, Lightbulb, PhoneSignal,
  TitleBox, PhotoCards, PhotoFull, ScriptCard, PillCompare, BehindText, FlowChain, PollCard, ListPop,
};

const Root = () => (
  <>
    {Object.entries(GRAPHICS).map(([id, component]) => (
      <Composition
        key={id}
        id={id}
        component={component}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={60}
        defaultProps={{durationInFrames: 60}}
        calculateMetadata={({props}) => ({durationInFrames: Math.max(6, Math.round(props.durationInFrames || 60))})}
      />
    ))}
  </>
);

registerRoot(Root);
