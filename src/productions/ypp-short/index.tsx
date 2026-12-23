import {registerRoot, Composition} from 'remotion';
import {YppShort} from './YppShort';

const Root: React.FC = () => (
  <Composition id="YppShort" component={YppShort} durationInFrames={2856} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
