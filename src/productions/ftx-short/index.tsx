import {registerRoot, Composition} from 'remotion';
import {FtxShort} from './FtxShort';

const Root: React.FC = () => (
  <Composition id="FtxShort" component={FtxShort} durationInFrames={2670} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
