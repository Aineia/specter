# Specter release highlights

Created and maintained by **[Enea Papa](https://eneapapa.com)**.

This page groups the work into useful milestones. Small fixes stay in the
[detailed changelog](CHANGELOG.md). Existing tags and published downloads remain
available in the [complete release archive](https://github.com/Aineia/specter/releases).

## 0.6.0 — Saved references and actionable differences

Paste tokens or save a trusted page as a reference, then compare another page.
Keep up to four site references, locate differences on the page and review them
in a larger dialog. Includes clearer accessibility categories, fresh page saves,
domain-based reference names and extension-reload cleanup.

[Downloads and release notes](https://github.com/Aineia/specter/releases/tag/v0.6.0)

Native Edge and fixture checks passed. Chrome manual-install and Firefox packages
are supplied for testing: the isolated Chrome reload test did not start an extension
worker, and Firefox native startup remains blocked. Firefox lint has 0 errors and
16 innerHTML warnings requiring review. Store releases are separate.

## 0.5.9 — Image exports, tokens and guided reviews

Copy images and SVG markup, keep original bytes or export WebP. Explore page styles
in a larger viewer, paste your reference tokens and check the page against them.
Reviews follow responsive layouts, Compare exports correctly, and the feature
guide includes nine recordings.

[Downloads and release notes](https://github.com/Aineia/specter/releases/tag/v0.5.9)

Edge/Chromium passed native checks. The Firefox package is experimental: native
runtime verification remains blocked by the test browser's startup error.
These downloads do not update the extension stores automatically.

## 0.5 series — Guided reviews and colour tools

Review findings by category on the page, locate fonts and resources, explore CSS
references and re-scan after fixes. Follow-up patches improved popup handoffs,
screenshot progress, picker placement and isolation from page styles.

[Earlier packages: 0.5.7](https://github.com/Aineia/specter/releases/tag/v0.5.7)

## 0.4 series — Safer checks and a clearer workflow

Improved result grouping and guidance, context-aware colour comparisons,
reference-token handling, reports and the browser install flow. These were
published as development pre-releases.

[0.4.2 development release](https://github.com/Aineia/specter/releases/tag/v0.4.2-dev)

## 0.3 series — Recovered project and open-source core

Established the maintained recovery source, prepared browser builds and opened
the core under Apache 2.0 with Specter branding reserved.

[0.3.2 development release](https://github.com/Aineia/specter/releases/tag/v0.3.2-dev)

## Earlier store builds

The project includes the older 0.1.0 authoring project and a preserved 0.2.0
installed build. Their missing history is documented in the changelog; no release
dates or tags have been reconstructed without evidence.
