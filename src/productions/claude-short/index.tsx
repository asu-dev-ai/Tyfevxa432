import { registerRoot, Composition } from 'remotion';
import { ClaudeShort } from './ClaudeShort';

const Root: React.FC = () => (
  <Composition id="ClaudeShort" component={ClaudeShort} durationInFrames={1600} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
