import {registerRoot, Composition} from 'remotion';
import {TemuScene6, TEMU_S6_FRAMES} from './TemuScene6';

const Root: React.FC = () => (
  <Composition
    id="TemuScene6"
    component={TemuScene6}
    durationInFrames={TEMU_S6_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
