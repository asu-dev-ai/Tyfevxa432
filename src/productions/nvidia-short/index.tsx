import { registerRoot, Composition } from 'remotion';
import { NvidiaShort } from './NvidiaShort';

const Root: React.FC = () => (
  <Composition id="NvidiaShort" component={NvidiaShort} durationInFrames={1188} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
