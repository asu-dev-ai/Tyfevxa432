import {registerRoot, Composition} from 'remotion';
import {TemuScene20, TEMU_S20_FRAMES} from './TemuScene20';

const Root: React.FC = () => (
  <Composition
    id="TemuScene20"
    component={TemuScene20}
    durationInFrames={TEMU_S20_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
