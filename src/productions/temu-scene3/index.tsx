import {registerRoot, Composition} from 'remotion';
import {TemuScene3, TEMU_S3_FRAMES} from './TemuScene3';

const Root: React.FC = () => (
  <Composition
    id="TemuScene3"
    component={TemuScene3}
    durationInFrames={TEMU_S3_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
registerRoot(Root);
