import {registerRoot, Composition} from 'remotion';
import {TemuScene19, TEMU_S19_FRAMES} from './TemuScene19';

const Root: React.FC = () => (
  <Composition
    id="TemuScene19"
    component={TemuScene19}
    durationInFrames={TEMU_S19_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
