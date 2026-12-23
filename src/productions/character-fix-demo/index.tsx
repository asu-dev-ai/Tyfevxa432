import {registerRoot, Composition} from 'remotion';
import {CharacterFixDemo, FIX_DEMO_FRAMES} from './CharacterFixDemo';

const Root: React.FC = () => (
  <Composition
    id="CharacterFixDemo"
    component={CharacterFixDemo}
    durationInFrames={FIX_DEMO_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
