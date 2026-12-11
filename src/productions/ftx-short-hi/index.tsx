import {registerRoot, Composition} from 'remotion';
import {FtxShortHi} from './FtxShortHi';

const Root: React.FC = () => (
  <Composition id="FtxShortHi" component={FtxShortHi} durationInFrames={3452} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
