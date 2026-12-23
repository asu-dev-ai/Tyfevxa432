import {registerRoot, Composition} from 'remotion';
import {TemuScene4, TEMU_S4_FRAMES} from './TemuScene4';

const Root: React.FC = () => (
  <Composition
    id="TemuScene4"
    component={TemuScene4}
    durationInFrames={TEMU_S4_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
