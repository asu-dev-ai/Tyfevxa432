import {registerRoot, Composition} from 'remotion';
import {TemuScene13, TEMU_S13_FRAMES} from './TemuScene13';

const Root: React.FC = () => (
  <Composition
    id="TemuScene13"
    component={TemuScene13}
    durationInFrames={TEMU_S13_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
