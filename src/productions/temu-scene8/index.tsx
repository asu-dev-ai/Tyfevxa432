import {registerRoot, Composition} from 'remotion';
import {TemuScene8, TEMU_S8_FRAMES} from './TemuScene8';

const Root: React.FC = () => (
  <Composition
    id="TemuScene8"
    component={TemuScene8}
    durationInFrames={TEMU_S8_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
