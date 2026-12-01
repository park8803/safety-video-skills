import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {WeeklyTopic15_3D, TOTAL_FRAMES as WT15_3D_FRAMES} from './wt15_3d';

// 편마다 Composition 한 줄씩 추가(새 편: 직전 편 tsx를 복사해 이름만 바꿔 쓴다)
const Root: React.FC = () => (
  <>
    <Composition id="WeeklyTopic15-3D" component={WeeklyTopic15_3D} durationInFrames={WT15_3D_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
