import {registerRoot, Composition} from 'remotion';
import {YppShort2027} from './YppShort2027';

const Root: React.FC = () => (
  <Composition id="YppShort2027" component={YppShort2027} durationInFrames={3300} fps={60} width={1080} height={1920} />
);
registerRoot(Root);
