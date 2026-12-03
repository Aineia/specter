# Specter — design inspector

Visual inspection and interface QA for designers and frontend developers.

**Public source, proprietary software.** Copyright © 2026 Eni (eneapapa.com).
The source is available to view; it is not offered under an open-source licence.
Use and redistribution are governed by [LICENSE.txt](LICENSE.txt). Third-party
components retain their own licences; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Status

Current development version: **0.3.2 local test**. This is not a published store
release and does not promise support for every app, frame or browser surface.
The recovered published baseline is 0.2.0. Store updates are manual.

Current work targets Chromium (Edge and sideloaded Chrome). Firefox release
packaging and compatibility verification remain separate work.

## Local build

Requires Node.js 22 and npm.

```sh
npm ci --prefix specter
node build-recovery.mjs
```

Open `edge://extensions` or `chrome://extensions`, enable Developer mode and
choose **Load unpacked → Specter-test-chromium**. Disable any other Specter copy
while testing. After rebuilding, reload the local extension and refresh the
inspected website.

The test extension has separate storage/identity from the store extension.

## Tests

```sh
npm ci --prefix qa
npm test --prefix qa
```

The tests use an isolated Google Chrome profile. On macOS they use the standard
application path. Override it with `CHROME_PATH` elsewhere, for example:

```sh
CHROME_PATH=/usr/bin/google-chrome npm test --prefix qa
```

UI/workflow tests use real rendered pages and screenshots behind mocked
extension APIs. Native sideloaded permissions, store installation and live
preview applications still require manual testing.

## Repository layout

| Path | Purpose |
|---|---|
| `recovery-source/` | Current working JavaScript modules and popup styles |
| `recovered-specter-0.2.0/` | Recovered built baseline, including assets used by the build |
| `specter/` | Historical 0.1.0 TypeScript source and build dependencies |
| `build-recovery.mjs` | Builds the current local Chromium extension |
| `qa/` | UI, workflow and capture regression checks |
| `CHANGELOG.md` | User-visible development changes |

Do not use the historical `specter/` build scripts for a current release: they
build the old source. Current working code includes recovered bundle sections
with compressed identifiers; it is not a complete restoration of the original
TypeScript source.

## Data and limitations

Review snapshots and reference tokens stay in local extension storage. Reviews
are scoped per tab and cleared when the tab closes. Reports are downloaded only
on user action; URL queries/hashes are omitted from report metadata.

Consistency findings are suggestions, not automatic proof of defects.
Accessibility checks are partial, not a compliance certification. Declared font
families are not proof of the font used for every rendered glyph. Timing dots are
a display guide, not an overall performance score.

## Releases

Keep source changes and a changelog entry together. Verify the local extension
in the target browser before preparing a store package. Do not upload the local
test manifest to a store or treat Chromium fixtures as Firefox verification.

Contact: revonatio@gmail.com · https://eneapapa.com
