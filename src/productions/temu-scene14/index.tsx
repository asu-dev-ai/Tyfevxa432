import {registerRoot, Composition} from 'remotion';
import {TemuScene14, TEMU_S14_FRAMES} from './TemuScene14';

const Root: React.FC = () => (
  <Composition
    id="TemuScene14"
    component={TemuScene14}
    durationInFrames={TEMU_S14_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
