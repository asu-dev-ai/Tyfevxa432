import {registerRoot, Composition} from 'remotion';
import {TemuScene17, TEMU_S17_FRAMES} from './TemuScene17';

const Root: React.FC = () => (
  <Composition
    id="TemuScene17"
    component={TemuScene17}
    durationInFrames={TEMU_S17_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
