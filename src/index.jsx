import React from 'react';
import {Composition, registerRoot} from 'remotion';
import data from '../public/data/episodes.json';
import {Talk} from './talk.jsx';
import {Recut} from './cut-v4.jsx';
import {ContinuityCut} from './continuity.jsx';

const samples = {first: 690, sales: 676, claims: 1125};

function Root() {
  return <>
    {data.flatMap((plan) => [
      <Composition key={plan.id + 'V1'} id={plan.id + '-v1'} component={Talk}
        defaultProps={{plan, variant: 'v1'}} fps={30} width={1080} height={1920}
        durationInFrames={Math.min(plan.frames, samples[plan.id])} />,
      <Composition key={plan.id} id={plan.id} component={Talk}
        defaultProps={{plan, variant: 'final'}} fps={30} width={1080} height={1920}
        durationInFrames={plan.frames} />,
      <Composition key={plan.id + 'Continuity'} id={plan.id + '-continuity'} component={ContinuityCut}
        defaultProps={{plan}} fps={30} width={1080} height={1920}
        durationInFrames={plan.frames} />,
      <Composition key={plan.id + 'Recut'} id={plan.id + '-recut'} component={Recut}
        defaultProps={{plan}} fps={30} width={1080} height={1920}
        durationInFrames={plan.frames} />,
    ])}
  </>;
}
registerRoot(Root);
