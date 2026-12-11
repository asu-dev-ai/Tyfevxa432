import {registerRoot, Composition} from 'remotion';
import {TemuScene15, TEMU_S15_FRAMES} from './TemuScene15';

const Root: React.FC = () => (
  <Composition
    id="TemuScene15"
    component={TemuScene15}
    durationInFrames={TEMU_S15_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
