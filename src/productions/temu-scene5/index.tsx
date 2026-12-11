import {registerRoot, Composition} from 'remotion';
import {TemuScene5, TEMU_S5_FRAMES} from './TemuScene5';

const Root: React.FC = () => (
  <Composition
    id="TemuScene5"
    component={TemuScene5}
    durationInFrames={TEMU_S5_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
