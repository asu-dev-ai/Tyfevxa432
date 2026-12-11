// Self-hosted fonts — REQUIRED in this sandbox: the headless Chrome instance cannot
// reach fonts.gstatic.com (ERR_SSL_PROTOCOL_ERROR), so @remotion/google-fonts times out
// on its delayRender handles. The woff2 files live in public/fonts/ (downloaded once via
// curl, which can reach Google Fonts) and are loaded through the FontFace API.
// Inter ships as ONE variable file (wght 100–900); Bebas Neue is a single 400 file.
// (On an unrestricted machine @remotion/google-fonts would work unchanged — this is an
// environment adaptation, not an engine limitation. See PORTING_NOTES.)

import {continueRender, delayRender, staticFile} from 'remotion';

const handle = delayRender('Loading self-hosted fonts');

const faces = [
  new FontFace('Bebas Neue', `url(${staticFile('fonts/bebas-400.woff2')})`, {
    weight: '400',
    style: 'normal',
  }),
  new FontFace('Inter', `url(${staticFile('fonts/inter-var.woff2')})`, {
    weight: '100 900',
    style: 'normal',
  }),
];

Promise.all(
  faces.map(async (f) => {
    const loaded = await f.load();
    document.fonts.add(loaded);
  })
)
  .then(() => continueRender(handle))
  .catch((err) => {
    // Surface the failure instead of hanging until the render timeout.
    console.error('Font loading failed', err);
    continueRender(handle);
  });
