import {registerRoot, Composition} from 'remotion';
import {AmbaniDemo, AMBANI_DEMO_FRAMES, AMBANI_DEMO_FRAMES_60} from './AmbaniDemo';

const Root: React.FC = () => (
  <>
    <Composition
      id="AmbaniDemo"
      component={AmbaniDemo}
      durationInFrames={AMBANI_DEMO_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="AmbaniDemo60"
      component={AmbaniDemo}
      durationInFrames={AMBANI_DEMO_FRAMES_60}
      fps={60}
      width={1920}
      height={1080}
    />
  </>
);
registerRoot(Root);
