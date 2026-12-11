import {registerRoot, Composition} from 'remotion';
import {TemuScene10, TEMU_S10_FRAMES} from './TemuScene10';

const Root: React.FC = () => (
  <Composition
    id="TemuScene10"
    component={TemuScene10}
    durationInFrames={TEMU_S10_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
