import {registerRoot, Composition} from 'remotion';
import {TemuScene11, TEMU_S11_FRAMES} from './TemuScene11';

const Root: React.FC = () => (
  <Composition
    id="TemuScene11"
    component={TemuScene11}
    durationInFrames={TEMU_S11_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
