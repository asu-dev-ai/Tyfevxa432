import {registerRoot, Composition} from 'remotion';
import {TemuScene2, TEMU_S2_FRAMES} from './TemuScene2';

const Root: React.FC = () => (
  <Composition
    id="TemuScene2"
    component={TemuScene2}
    durationInFrames={TEMU_S2_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
