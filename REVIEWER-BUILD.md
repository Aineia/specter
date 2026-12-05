# Building Specter 0.6.0

Requirements: Node.js 22, npm, internet access to install the locked dependencies.
Unzip `specter-0.6.0-sources.zip`, then run from its root:

```sh
npm ci --prefix specter
node build-recovery.mjs --firefox
```

The output is `Specter-test-firefox/`. This is a local test build. To reproduce
the submitted Firefox package contents (including the release display name), run:

```sh
node --input-type=module -e "import {buildExtension} from './build-recovery.mjs'; await buildExtension({browser:'firefox',output:'Specter-publish/firefox',release:true})"
```

The release manifest is at `Specter-publish/firefox/manifest.json`. ZIP the
contents of that folder, with the manifest at the archive root.

Current working JavaScript lives in `recovery-source/`. Some code was recovered
from the owner's installed 0.2.0 package and formatted; it includes a bundled
React runtime. The original 0.2.0 authoring source was not recovered. The older
0.1.0 TypeScript project is included in `specter/` for historical context and
locked build dependencies, but does not generate the current JavaScript.
The build copies baseline assets, bundles the maintained recovery modules with
esbuild, adds CSS overrides, and writes the browser-specific manifest.

Firefox uses Manifest V3 background scripts and requires Firefox 142 or later.
It keeps the published extension ID, requests no debugger permission and omits
the Chromium state simulation implementation. Local storage and messaging have
a callback/promise compatibility adapter. There are no remote runtime scripts.

Source acceptance and signing remain subject to Mozilla review. In particular,
the recovered-source limitation above is disclosed rather than described as the
missing original authoring source.

The clipboard-write permission supports copying inspected images as PNG. It does
not grant clipboard-read access. Image exports can fetch the selected original
from its server; conversions are bounded to 32 megapixels and 32 MB of source data.
