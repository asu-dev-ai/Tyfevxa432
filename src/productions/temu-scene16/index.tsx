import {registerRoot, Composition} from 'remotion';
import {TemuScene16, TEMU_S16_FRAMES} from './TemuScene16';

const Root: React.FC = () => (
  <Composition
    id="TemuScene16"
    component={TemuScene16}
    durationInFrames={TEMU_S16_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
