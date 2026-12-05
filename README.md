# Specter

Created and maintained by **[Enea Papa](https://eneapapa.com)**.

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
- Browses findings by category on the page, with guidance and next/previous controls.
- Maps headings and missing labels with explanations and explicit dismissal.
- Highlights text using a selected font family.
- Explores page colours, text sizes, spacing and corners; select a value to locate it.
- Shows readable CSS property names and their declared variable references.
- Checks solid colours, text sizes, positive pixel spacing and corner radii against a reference saved for the current site. Save up to four site references, reuse one explicitly on another site, or delete one using its trash action. Import CSS or JSON, or explore a trusted page and choose **Save as this site’s reference**. A value match alone does not establish which semantic CSS variable supplied it.
- Picks colours, including nearby swatches, and takes page or preview screenshots.
- Downloads findings as Markdown or JSON.

The checks help you investigate a page. They don't prove that every difference
is a bug or that a site passes an accessibility standard.

## Install Specter

[Feature guide and installation](https://specter.eneapapa.com/)

| Browser | Install |
| --- | --- |
| Microsoft Edge | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/ofiocjcgdalcpcmnlhdhdngcciglnbio) |
| Firefox | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/specter-design-inspector/) |
| Chrome / Chromium | [Download the Chromium build from GitHub](https://github.com/Aineia/specter/releases/latest) |

The store listings are the published channel. The current Edge/Chromium release is available on GitHub for manual installation. The Firefox
beta still needs native runtime verification. The signed Firefox store version
is a separate, already-published build.

[Release highlights](RELEASES.md) · [All published downloads](https://github.com/Aineia/specter/releases) ·
[Full changelog](CHANGELOG.md) · [Report a bug](https://github.com/Aineia/specter/issues/new/choose)

## Try it locally

The latest GitHub release is **0.6.0**, with saved token references, actionable
difference reports and clearer interface reviews. Native Edge checks pass;
Chrome uses the same Chromium code, but its latest native reload check was blocked. Store updates are submitted separately.
Edge and Chrome share a Chromium build. A separate Firefox 142+ build is also
prepared, but native Firefox runtime verification is still outstanding.

You'll need Node.js 22, npm, and Chrome or Edge.

```sh
npm ci --prefix specter
node build-recovery.mjs
```

Open `edge://extensions` or `chrome://extensions`, turn on **Developer mode**,
then choose **Load unpacked** and select `Specter-test-chromium`.
Disable any other Specter copy while testing. After rebuilding, reload the
extension and refresh the website.

To prepare the browser ZIPs, unpacked test folders and Firefox reviewer source:

```sh
node package-release.mjs
```

Open `Specter-publish/UPLOAD-GUIDE.txt` for the right file for each store. The
packages are prepared locally; this does not publish a store update. Firefox
source and build limitations are documented in [REVIEWER-BUILD.md](REVIEWER-BUILD.md).

While picking colours, press **Space** to pause or resume. When paused, use
**0** for the main colour or **1–4** for nearby colours. Hover a numbered swatch
to see where it was sampled. **Escape** closes the picker or cancels a screenshot.
Screenshot progress appears in a separate small extension window. Nearby swatches
stay beside the magnifier; paused hover shows the sampled pixel in a small zoom dot.

`Specter-publish/` contains the current upload ZIPs, reviewer-source ZIP, unpacked
browser folders and upload guide. Older local builds and notes live separately in
`Specter-archive/`. The public feature guide is maintained in `docs/`; see
[showcase image instructions](docs/SHOWCASE.md).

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

Have an idea or found a bug? [Email Enea](mailto:revonatio@gmail.com?subject=Specter%20feedback)
or [open a GitHub issue](https://github.com/Aineia/specter/issues/new/choose).
Email doesn’t require a GitHub account. **Settings → Send feedback** in Specter
opens the same email address.

Want to help with code or testing? Read the [contribution guide](CONTRIBUTING.md).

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
APIs. The separate `node qa/chromium-native.mjs` check installs the actual build in an
isolated Edge profile and checks scripting, storage, highlights and screenshot
downloads. Set `EDGE_PATH` if Edge is installed elsewhere. Embedded app previews
still need testing on the actual target site. Passing fixtures isn't a guarantee that every site works.

`node build-recovery.mjs --firefox` prepares a Firefox test build. With Playwright
Firefox installed, `node qa/firefox-native.mjs` exercises a temporary add-on.
The current machine's Firefox test binary fails at profile startup before loading
the extension, so that native check has not passed. Mozilla lint reports no
errors, with dynamic HTML warnings in recovered code still requiring review.

The critical review and remaining product gaps are recorded in
[QA-REVIEW.md](QA-REVIEW.md).

## Your data

Reference tokens, review results and Page health scans stay in local extension storage. Reviews
are kept per tab and cleared when the tab closes. Reports download only when
you request them; their main page URL omits query strings and fragments. See
[the privacy policy](PRIVACY.md) for details.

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

Created by **Enea Papa** — [eneapapa.com](https://eneapapa.com)
