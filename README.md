# Specter

Check how a website is built, find inconsistent styles, and see where they
appear on the page.

Specter is a browser extension for designers and frontend developers. Point at
an element to inspect its spacing, type and colours. Scan the interface for
possible inconsistencies, click a finding to locate it, then re-scan after a fix
to see what changed.

## What it does

- Inspects elements, spacing, typography, colours and layout.
- Finds possible differences between matching components.
- Keeps scan results when you close and reopen the popup.
- Highlights findings and text using a selected font family.
- Compares values against a reference you choose or import from code.
- Picks colours, including nearby swatches, and takes page or preview screenshots.
- Downloads findings as Markdown or JSON.

The checks help you investigate a page. They don't prove that every difference
is a bug or that a site passes an accessibility standard.

## Try it locally

The current development build is **0.3.3**. It isn't a new store release.
Development currently targets Edge and sideloaded Chrome; the updated Firefox
build still needs separate compatibility testing.

You'll need Node.js 22, npm, and Chrome or Edge.

```sh
npm ci --prefix specter
node build-recovery.mjs
```

Open `edge://extensions` or `chrome://extensions`, turn on **Developer mode**,
then choose **Load unpacked** and select `Specter-test-chromium`.
Disable any other Specter copy while testing. After rebuilding, reload the
extension and refresh the website.

## Working on the code

Start in **`recovery-source/`**. That's where current changes belong.

The working code was recovered from an installed 0.2.0 extension.
Some files still contain bundled code and short variable names. We're improving
that structure as we work on it.

`specter/` contains the older 0.1.0 TypeScript project and the build dependencies.
Its own build scripts produce the old version. Use `node build-recovery.mjs`
from the repository root for the current build.

| Path | Contents |
|---|---|
| `recovery-source/` | Current extension code and styles |
| `recovered-specter-0.2.0/` | Recovered baseline and build assets |
| `specter/` | Older source and build dependencies |
| `qa/` | UI, workflow and screenshot tests |
| `CHANGELOG.md` | Changes from the earliest recovered version onward |

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
Small fixes, reproducible bug reports and browser testing are welcome.

## Run the tests

```sh
npm ci --prefix qa
npm test --prefix qa
```

Tests run Chrome in a separate temporary profile. They don't touch your normal
browser profile. On macOS, the default Chrome installation is used. Elsewhere,
set its executable path:

```sh
CHROME_PATH=/usr/bin/google-chrome npm test --prefix qa
```

The tests use rendered pages and real screenshot pixels, with mocked extension
APIs. We still test sideloaded builds manually for permissions, downloads and
embedded app previews. Passing fixtures isn't a guarantee that every site works.

## Your data

Reference tokens and review results stay in local extension storage. Reviews
are kept per tab and cleared when the tab closes. Reports download only when
you request them; their page metadata omits URL queries and fragments.

## Licence and future paid features

Specter's core code is licensed under **[Apache 2.0](LICENSE.txt)**. You can use
it, contribute changes and build on it under those terms. Contributors keep
copyright in their contributions.

We may offer separately licensed paid features or services later. There are no
subscription features in this repository today. Code already released under
Apache 2.0 stays available under that licence.

The Specter name, logos and extension icons are reserved. See
[LICENSING.md](LICENSING.md), [BRANDING.md](BRANDING.md), and the
[third-party notices](THIRD_PARTY_NOTICES.md) for the boundaries.

Made by Eni — [eneapapa.com](https://eneapapa.com)
