import {registerRoot, Composition} from 'remotion';
import {TemuScene9, TEMU_S9_FRAMES} from './TemuScene9';

const Root: React.FC = () => (
  <Composition
    id="TemuScene9"
    component={TemuScene9}
    durationInFrames={TEMU_S9_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
