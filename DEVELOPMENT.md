# Build and test Specter

Start in `recovery-source/`. The older `specter/` project supplies locked build dependencies; its WXT commands do not build the current extension. Preserve `recovered-specter-0.2.0/`, which contains required baseline assets.

Some maintained code was recovered from the owner's installed 0.2.0 extension. The original authoring source was not recovered. See [REVIEWER-BUILD.md](REVIEWER-BUILD.md) for the disclosure and exact release-build instructions.

## Build locally

Requirements: Node.js 22, npm, and Chrome or Edge.

```sh
npm ci --prefix specter
node build-recovery.mjs
```

Open `edge://extensions` or `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select `Specter-test-chromium/`.

Disable other Specter copies while testing. After rebuilding, reload the extension and refresh the website. Opening the popup stops colour picking; Escape closes page tools.

## Run checks

```sh
npm ci --prefix qa
npm test --prefix qa
```

Fixtures use rendered pages and real screenshot pixels with mocked extension APIs. They run in a separate temporary browser profile. On macOS, the default Chrome installation is used. Elsewhere, set its executable path:

```sh
CHROME_PATH=/usr/bin/google-chrome npm test --prefix qa
```

Native checks install the real unpacked extension in an isolated profile:

```sh
node qa/chromium-native.mjs
node qa/reload-native.mjs
```

Set `EDGE_PATH` if Edge is installed elsewhere. Native Edge checks previously passed; this is not a guarantee of Chrome runtime coverage or compatibility with every site. Test embedded previews on the actual target site.

For Firefox:

```sh
node build-recovery.mjs --firefox
node qa/firefox-native.mjs
```

The native Firefox check requires Playwright Firefox. Its last recorded run failed at browser profile startup before loading the add-on. The isolated Chrome reload check did not start an extension worker. Neither is recorded as a runtime pass. Mozilla lint reported no errors and 16 dynamic HTML warnings requiring review. See [QA-REVIEW.md](QA-REVIEW.md) for the scoped results and remaining gaps.

Firefox has no Chromium debugger API, so debugger-based state simulation is unavailable. Use the signed store build for normal Firefox installation.

## Package a release

```sh
node package-release.mjs
```

Generated `Specter-publish/` contains browser ZIPs, unpacked builds, matching reviewer source, checksums and `UPLOAD-GUIDE.txt`. Read that guide before uploading. Packaging does not publish to any store. Never commit generated builds or credentials.

## Project map

| Path | Contents |
| --- | --- |
| `recovery-source/` | Current extension code and styles |
| `recovered-specter-0.2.0/` | Required recovered baseline and assets |
| `specter/` | Older source and locked build dependencies |
| `qa/` | Fixture and native browser checks |
| `docs/` | Public feature guide and media |

For website changes, run `node qa/launch.mjs` after installing the QA dependencies. [docs/SHOWCASE.md](docs/SHOWCASE.md) explains the media slots. For contribution guidance, see [CONTRIBUTING.md](CONTRIBUTING.md).
