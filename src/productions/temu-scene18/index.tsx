import {registerRoot, Composition} from 'remotion';
import {TemuScene18, TEMU_S18_FRAMES} from './TemuScene18';

const Root: React.FC = () => (
  <Composition
    id="TemuScene18"
    component={TemuScene18}
    durationInFrames={TEMU_S18_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
