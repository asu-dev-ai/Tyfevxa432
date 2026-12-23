import {registerRoot, Composition} from 'remotion';
import {AnimDemo, DEMO_FRAMES} from './AnimDemo';

const Root: React.FC = () => (
  <Composition
    id="AnimDemo"
    component={AnimDemo}
    durationInFrames={DEMO_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
