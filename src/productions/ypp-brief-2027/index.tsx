import {registerRoot, Composition} from 'remotion';
import {YppBrief2027} from './YppBrief2027';

const Root: React.FC = () => (
  <Composition id="YppBrief2027" component={YppBrief2027} durationInFrames={1920} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
