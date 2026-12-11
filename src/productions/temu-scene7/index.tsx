import {registerRoot, Composition} from 'remotion';
import {TemuScene7, TEMU_S7_FRAMES} from './TemuScene7';

const Root: React.FC = () => (
  <Composition
    id="TemuScene7"
    component={TemuScene7}
    durationInFrames={TEMU_S7_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
