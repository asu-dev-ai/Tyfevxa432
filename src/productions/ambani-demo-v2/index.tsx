import {registerRoot, Composition} from 'remotion';
import {AmbaniDemoV2, AMBANI_DEMO_V2_FRAMES} from './AmbaniDemoV2';

const Root: React.FC = () => (
  <>
    <Composition
      id="AmbaniDemoV2"
      component={AmbaniDemoV2}
      durationInFrames={AMBANI_DEMO_V2_FRAMES}
      fps={60}
      width={1920}
      height={1080}
    />
  </>
);
registerRoot(Root);
