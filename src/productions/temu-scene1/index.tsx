import {registerRoot, Composition} from 'remotion';
import {TemuScene1, TEMU_S1_FRAMES} from './TemuScene1';

const Root: React.FC = () => (
  <Composition
    id="TemuScene1"
    component={TemuScene1}
    durationInFrames={TEMU_S1_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
