import {registerRoot, Composition} from 'remotion';
import {TemuScene12, TEMU_S12_FRAMES} from './TemuScene12';

const Root: React.FC = () => (
  <Composition
    id="TemuScene12"
    component={TemuScene12}
    durationInFrames={TEMU_S12_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
