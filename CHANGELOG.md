# Changelog

This history starts at **0.1.0**, the earliest version recovered—not a 1.0 release.
Versions 0.2.1 onward below are development builds made during recovery on
3 December 2026. They are not extension-store releases.

The original Git history was not recovered. Earlier entries use available source,
backup version labels and the published 0.2.0 build. Gaps are marked rather than
filled with guessed changes. Git history in this repository begins at 0.3.2.

## Unreleased

- Simplified the project’s licensing message: free and open source under Apache 2.0. Removed the future paid-feature roadmap; creator credits and branding reservations remain.

## 0.6.0 — 5 December 2026

- Name page-derived references after the current domain instead of carrying over the previously selected reference name. Custom imported names remain unchanged.

- Clean up the inspector after an extension reload without writing through an invalidated runtime or logging an expected shutdown warning.

- Make differences actionable with current values, reference comparisons, element context and Show on page. Collapse each category’s reference scale once and remove unused CSS search/layout gaps.

- Load a dedicated differences viewer on demand so existing page scripts cannot open an empty CSS-variable browser instead. Verify rendered rows and centred page-modal dimensions.

- Open reference differences in a large centred page dialog, refresh page values when saving, and move Paste tokens navigation into its heading.

- Show a single saved reference directly. Multiple references use one custom menu with inline Use and Delete actions, replacing separate management navigation.

- Add a non-destructive back action from saved tokens to all setup routes, including reading the current page.

- Use one Saved tokens group and one reference list for choosing and management. Delete removes matching copies across sites and their saved comparison reports.

- Add direct custom saved-reference selection with keyboard navigation, deduplicate identical site copies in the chooser, and show token source sites in the section title.

- Split reference setup into Paste, Read page and Use saved reference routes. Separate reference deletion from token viewing and share Scan button hover styling across page actions.

- Preserve comparison sessions across popup reopen, refresh saved references live, serialize reference mutations and reject stale/invalid page reads.
- Prevent misleading clean-scan states, support SVG-title control names, preload reference edits and keep reviewer positioning stable during animations.

- Put reference selection in the Design tokens header and add a grouped current-versus-reference differences modal with orange review metrics.

- Ignore stale settings reads during rapid tool changes. Refresh regression journeys for the current single-action review and reference flows.

- Limit saved references to four sites and 256 KB each. Manage reusable references in a compact selector with a saved-reference manager.

- Name saved token references and explicitly reuse them on another site. Keep source references intact and disclose local reference metadata in the privacy policy.

- Unified Design review under Check this page. Added solid-background text contrast, form labels, page title/language, empty headings, ARIA references and frame/image-button names. Very small text is readability advice. Markdown and JSON exports include fix guidance, selectors and manual checks.

- Save a separate design reference for each site from imported tokens or a trusted page. Page checks now include positive pixel spacing and individual corner radii.

## 0.5.9 — Image exports, token checks and guided reviews · 5 December 2026

- Added page-health and token-matching recordings to the public guide. Combined
  interface auditing and token checking in one section and retained its token deep link.

- Fixed review callouts remaining visible after responsive layouts hide their
  targets. Added off-screen/removed status, a reveal action and automatic timeline
  scrolling. Review panels avoid the selected element; resized audits are stale.
- Active CSS preview now includes hover and ancestor state. Forced nodes are
  cleared between previews; queued debugger commands and request IDs prevent
  old replies overriding a newer choice. Preview controls are keyboard buttons.
- Added the Inspect recording and a white-backed favicon to the feature guide.
  Added a local recording fixture with exact tokens and delayed image/font requests.

- Made Run audit the main Design review action and demoted the accessibility overlay.
  Clarified scan timestamps and pinned selection. Stale or empty scans never show
  a green success state.

- Fixed Compare’s missing download icon, added accessible close/download controls,
  and restored selection of elements behind the panel. Escape returns to element A.
- Copy matching tokens now exports a JSON subset of the approved reference, with
  no CSS fallback or invented variable bindings. CSS and Tailwind copy actions
  await clipboard confirmation; denied writes no longer claim success.
- Improved direct SVG/image selection when page styles disable pointer events,
  using bounded hit testing and retaining visibility/clipping checks.
- Moved font families from Page health into page styles, keeping font highlights.
  Clean audits show a green, scoped result. Page-style viewing is a secondary action.

- Simplified tokens to page-style exploration and one save-and-check action, with
  a visible paste field and collapsed value groups. Moved raw CSS names behind
  the page-style viewer and removed automatic approval of discovered values.
- The larger viewer groups colours, text sizes, spacing and corners, links values
  to page highlights, and exports an unapproved inventory. Re-checking refreshes
  highlights. Showcase videos now use equal-width grids within each section.

- Grouped the picker and image palettes under Colours, followed by image/SVG
  exports. Shortened showcase copy and removed repeated lists and captions.

- Moved CSS variable details out of the popup into a searchable page dialog.
  Follow actual variable references, inspect values and definitions, and dismiss
  with Escape, close or backdrop. The compact popup keeps page values prominent.
- Added six compressed feature recordings to the public guide, with posters and
  two SVG clips grouped together. Videos are user-controlled and pause each other.
  Sidebar selection stays on its destination during long smooth scrolls.

- SVG files displayed through image elements now offer Copy SVG markup, including
  extensionless URLs detected from the response format. Copy preserves vector
  source; original download and WebP export remain available.

- Unified popup, inspector and page-tool controls on the shared Lucide icon set.
  Image actions use download, file-image, copy and camera; WebP includes a compact
  format label and each action has an accessible name.

- Fixed image copying across origins by loading the source through the extension
  and encoding a clean PNG. Added clipboard-write permission; success is shown
  only after the clipboard accepts the image.
- Original downloads now save the actual source bytes. WebP exports keep source
  pixel dimensions and transparency, and reject unsupported encoding. Responsive
  images use encoded dimensions rather than density-adjusted page dimensions.
- Image actions show progress and useful errors. Requests time out and enforce
  byte/pixel limits; failed conversions no longer silently claim success.
- Fixed element captures of fully visible fixed-position images. Missing tiles
  abort the download; moved, rotated or clipped targets report their limits.
  Escape cancels, resources are released, and clipboard denial still allows a
  correctly labelled PNG download. Standalone SVG exports retain computed colours.
- Added native Chromium regression checks for clipboard pixels, download bytes,
  WebP transparency, SVGs, responsive images, credentials, failures and limits.

- Added visible hover, press, focus and copied-check states to nearby colour
  swatches. Source-pixel previews also appear on hover before pausing.
- Reused one colour readout for the active main or nearby colour. Copy feedback
  replaces its hex text at the selected colour; separate duplicate toasts were
  removed. Older clipboard responses cannot replace a newer copy result.
- Published the verified Chromium batch as 0.5.9 with browser packages, matching
  reviewer source and checksums. Firefox remains experimental: its native test
  browser fails before loading the add-on. Store submission is separate.

- Removed the sidebar selection border, added a subtle grey fill and shortened
  marker motion to 160ms. Clicked sections stay selected during smooth scrolling.

- Reworked the public feature guide with Base UI’s neutral palette and a
  rail-style sidebar with an animated scroll marker. Removed the interactive
  inconsistency demo and illustrative panels.
- Added image/video placeholders configured through docs/media.json, native
  video controls, mobile sidebar navigation and reduced-motion support.

- Added a GitHub Releases timeline for the tracked development versions, with
  browser downloads, matching source and checksums attached to 0.4.1.

## 0.5.7 — Centred colour-picker numbers · 4 December 2026

- Positioned copied-colour feedback outside the swatches so it cannot hide
  another numbered colour.

- Centred swatch digits explicitly and reset padding, line height, indentation
  and dimensions. Isolated the swatches and picker toolbar in shadow roots so
  page button rules and pseudo-elements cannot distort them.
- Added a regression check with hostile page button styles, including important
  padding, minimum widths and pseudo-elements, measuring every digit’s centre.

## 0.5.6 — Floating nearby-colour helper · 4 December 2026

- Separated the Nearby helper from the swatches with a measured 12px gap.
  It prefers the top or right and avoids the magnifier, toolbar and viewport
  edges. Reduced its typography to a small helper label.

## 0.5.5 — Cleaner picking, moving targets and feature guide · 4 December 2026

- Replaced the picker’s paused status badge with a compact Pause/Resume control,
  Space shortcut, Escape hint and close button. Nearby swatches are beside the
  magnifier again and freeze in place while paused.
- Hovering a paused nearby swatch shows a small magnified dot at its sampled
  pixel, with its hex value and a thin tooltip border. Removed the persistent
  Main label; keyboard copying remains available through 0 and 1–4.
- Added direct dismissal to finding callouts and identifiable destinations for
  unnamed links. Reviews follow related animation, resize, font/image loading
  and DOM replacement, with throttled updates and observer cleanup.
- Merged font text fragments into one lighter outline per text block and removed
  the redundant font callout.
- Rebuilt the public showcase with a left feature menu, section examples, real
  colour-copy interaction and screenshot replacement instructions.
- Fixed a flaky GitHub check that sampled a close button midway through a hover
  transition. Kept checks on PRs or explicit dispatches.
- Kept current upload packages together and moved historical builds/local notes
  to a separate ignored archive. Removed duplicate unpacked reviewer source.

## 0.5.4 — Capture-button corners · 4 December 2026

- Rounded the outer corners of the paired capture buttons so their purple hover
  and focus borders follow the container instead of being clipped square.

## 0.5.3 — Tool handoffs and review controls · 4 December 2026

- Fixed both visible Inspect buttons overriding the popup-closing handler.
- Screenshot progress now requests foreground focus when opened and when ready,
  instead of opening behind the browser. Added a 16px progress track, percentage,
  animated preparation state and reduced-motion support. Tiled capture still
  scrolls the source page; the progress window stays outside the saved image.
- Replaced the review dropdown with category arrows and a timeline list. Select a
  check directly or use previous/next; long lists render a bounded window.
- Kept nearby swatches in a fixed tray before and after Space pauses sampling.
  Sample markers show their original pixel locations, with consistent tooltips.
- Reused icon-button sizing, hover and focus states for page-tool close controls
  and popup close buttons. Capture actions now have a purple hover outline;
  settings use neutral selected segments like the token tabs.

## 0.5.2 — Review and colour-picker controls · 4 December 2026

- Count affected elements within each category. Page reviews use a single counter
  and move to the next category after the last item in the current group.
- Removed repeated category explanations, shortened result guidance, and matched
  count badges across single-result sections and accordions.
- Replaced filled close buttons with centred ghost buttons in page tools.
- Moved screenshot progress into a small extension window, with a progress bar,
  Escape cancellation and native window-close cancellation. The progress UI stays
  outside the image instead of flashing between capture tiles.
- Added Space to pause/resume colour picking. Select the main colour with 0 or a
  nearby colour with 1–4; hover numbered swatches to locate their sampled pixels.
- Verified native Edge capture, progress-window cancellation, popup/review flows,
  colour-picker cleanup and screenshot pixel cases. Firefox remains experimental
  until its native runtime check can run.

## 0.5.1 — Chromium release · 4 December 2026

- Fixed the popup header focus warning: inactive header controls use native hidden
  state instead of aria-hidden, and focus moves to the equivalent visible control
  when the compact toolbar appears or disappears.
- Added a regression check that retains settings-button focus while scrolling in
  both directions and checks for blocked aria-hidden warnings.
- Published the tested Edge/Chromium packages as a normal GitHub release. Firefox
  store installs remain available; the new Firefox build is still experimental.

## 0.5.0 — Guided page reviews · 4 December 2026

- Replaced the cryptic accessibility badge with a heading/label map, clear scope,
  practical guidance, a close button and Escape dismissal. Mapped headings open
  their own explanations; flagged items can be reviewed in sequence.
- Kept the whole grouped review available on the page after the popup closes,
  with category selection, previous/next findings, scanned/common values and
  guidance. Multiple matching elements can be visited within a finding.
- Made single findings direct sections; groups with multiple results use
  accordions, with only the first such group expanded initially.
- Rounded result hover cards, added space beside the timeline, replaced the
  permanent Show on page line with a hover/focus hint, and revised result copy.
- Added real CSS custom-property names, authored variable references, source
  information and links between definitions. Shared-value matches are labelled
  separately from verified token usage. Cross-origin and scan limits are shown.
- Preserved names and graph metadata in page-value exports. Token collection is
  bounded and remains user-triggered, with no background stylesheet polling.
- Added a dedicated review/token-graph workflow test, including popup dismissal,
  category navigation, accessibility dismissal, blocked CSS definitions and
  narrow-screen callouts. Added real token references to the public demo.

This is a beta. The checks remain partial and CSS relationships do not prove
semantic intent or winning per-element bindings. Firefox native runtime
verification and extension-store updates remain separate release steps.

## 0.4.2 — Public beta preparation · 3 December 2026

- Credited Enea Papa by full name as creator and maintainer in the extension,
  manifest, website, README and ownership notices. Preserved contributor and
  third-party attribution; the Apache core licence is unchanged.
- Added an install page with official Edge/Firefox store links and GitHub
  downloads for Chrome/Chromium. Store builds and beta builds are clearly separate.
- Added an interactive example verified by the real scan engine: locate the
  inconsistent button, fix it and re-scan.
- Added structured bug reports, contribution ownership and automated PR checks.
- Prepared clearer store descriptions without claims of full accessibility or
  complete design-token enforcement. Store submissions remain separate.

## 0.4.1 — Local development · 3 December 2026

- Ended colour picking when the popup reopens or another page tool starts.
  Cancelled pending startup and released canvases/listeners on exit.
- Coalesced picker redraws into animation frames, batched nearby-colour reads,
  reused unchanged swatches and suspended active tools in hidden tabs.
- Added repeat-session cleanup, idle renderer and mouse-event burst checks.

- Stopped colour suggestions based only on shared class names. Comparable solid
  backgrounds/foregrounds and readable candidate colours are now required.
  Image, gradient, translucent and blended contexts are skipped rather than guessed.
- Labelled style comparisons as possible variations, separate from accessibility
  failures. The inspector now reports uncertainty for layered backgrounds too.
- Invalidated saved scans from the older comparison schema so unsafe colour
  suggestions cannot reappear after upgrading.
- Split Design tokens into Explore this page and Use your tokens. Exploration
  inventories rendered colours, text sizes, spacing and corners, with locations
  and JSON export. It never replaces a saved reference automatically.
- Reduced token-card setup copy and added a compact colour grid. Reference
  management sits behind Change reference; comparison coverage is stated plainly.
- Preserved fractional size references and resolved imported rem sizes against
  the inspected page root instead of assuming 16px.
- Preserved imported colour transparency and rejected imports with no supported
  values. Translucent reference colours are skipped rather than treated as opaque.
- Gave highlights a 4px border with a 2px gap outside the element, retaining the
  existing fill. Corrected the font-family icon and separated Inspect/Scan icons.
- Shortened repeated padding values and fixed singular element-count labels.
- Cached sibling indexes while building scan selectors to avoid repeated work.
- Added colour-context regression cases and a native Edge test, including an
  actual stitched PNG download. Recorded the critical review in QA-REVIEW.md.

These remain local development packages. Firefox runtime verification and store
review are still outstanding; see the reviewer instructions and QA review.

## 0.4.0 — Local development · 3 December 2026

- Increased font-family counts and element counts to 14px, with 12px supporting
  text. Enlarged duration dots and strengthened their green/red colours.
- Removed the old 50-location font limit: scans keep up to 500 references and
  existing smaller snapshots can discover missing matching text on selection.
- Batched visible highlight markers and animation-frame redraws during scrolling.
- Added viewport-aware callouts with arrows. Successful page selections close
  the popup so it cannot cover the highlight; Page health results persist locally.
- Moved the colour picker's Finish control to a clear top-centre position.
- Added a compact Inspect/shortcuts/settings toolbar while the popup is scrolled.
- Made finding categories collapsible. Added specific accessibility and style
  guidance, plus actual/common colour swatches. Typography suggestions explain
  the matching-component comparison rather than claiming a universal ideal size.
- Added separate Edge, Chrome and Firefox package generation and reviewer source.
  Firefox excludes Chromium-only debugger state simulation and explains the limit.
- Updated the privacy policy to describe locally saved reviews and page details.
- Added AGENTS.md with the working source, build steps and project decisions.

These are prepared development packages, not store releases. Chromium fixture
checks pass; native Firefox testing is blocked by the test browser's profile
startup failure. Firefox lint has no errors; recovered dynamic HTML warnings and
store acceptance still require review. Original 0.2.0 authoring source is missing,
which is disclosed in the Firefox reviewer instructions.

## 0.3.3 — Open-source core · 3 December 2026

- Released the first-party core code under Apache 2.0, with branding reserved.
- Documented how future separately licensed paid modules or services can coexist
  with the open core. No subscription feature has been added.
- Rewrote the project description and README in plain language.
- Added contribution instructions, licensing boundaries and attribution notices.
- Expanded this changelog back to the first recovered version.
- Included licence and notice files in generated local builds.

This changes the licensing of the current source tree. Earlier commits and
published packages retain their original notices. It does not add new inspector
features or publish a store update.

## 0.3.2 — Local development · 3 December 2026

- Added page callouts explaining a selected finding and its scanned/common values.
- Highlighted matching text together when selecting a font family, using a distinct
  colour. Consolidated font information into Page health.
- Kept the colour picker open after copying, with Done and Escape to exit.
- Added compact four-step duration indicators and simpler resource-file links.
- Replaced the report-format dropdown with direct Markdown and JSON downloads.
- Created this GitHub repository with build instructions, tests and a changelog.

The initial repository snapshot is tagged `v0.3.2-dev`. It used the earlier
proprietary licensing policy; the open-core change is recorded in 0.3.3.

## 0.3.1 — Local development · 3 December 2026

- Grouped findings by category, with vertical guides and separate comparison values.
- Added a reference flow: find CSS values, choose a reference, then find differences.
- Recorded whether reference tokens were detected or imported and which site they
  belong to. Detected values require confirmation before comparison.
- Suppressed empty difference badges and stopped comparisons without a confirmed,
  matching reference. Unsupported/translucent colours are excluded.
- Removed the incomplete page-health token-fidelity percentage output.
- Made page-health font rows locate text; resource rows identify files and locate
  matched image/background elements.
- Labelled nearby colours and moved copy feedback beside the picker.

## 0.3.0 — Local development · 3 December 2026

- Added Scan interface for possible component inconsistencies and basic missing
  accessible-name/alt checks.
- Saved the latest and previous comparable review per tab, restoring results when
  the popup reopens and flagging changed documents.
- Added New, Still present and Resolved comparisons on re-scan.
- Added pinned on-page findings/font selection with next, previous and clear controls.
- Added nearby-colour swatches, Lucide action icons and report downloads.
- Added an end-to-end fixture for scan, reopen, locate, fix and re-scan.

## 0.2.5 — Local development · 3 December 2026

- Fixed the full-page screenshot message route skipping capture when an optional
  callback was absent.
- Added a regression check for the actual message entry point, beyond testing the
  capture engine alone.

## 0.2.4 — Local development · 3 December 2026

- Added action states: Scan / Scanning / Re-scan, with retry copy after failures.
- Added repeat-action labels for audits and consistency checks.
- Increased padding and gaps in settings choice groups.

## 0.2.3 — Local development · 3 December 2026

- Restored the original 362px popup width and removed viewport-dependent shrinking.
- Kept paired action labels on one line.
- Constrained settings/shortcut panels to the popup, with internal scrolling.
- Made empty token import focus its input instead of looking permanently busy.
- Added a detection timeout and loading-state cleanup.

## 0.2.2 — Local development · 3 December 2026

- Reworked full-page capture for documents, scrollable areas and embedded previews.
- Added bounded preparation for lazy content, two-dimensional stitching, pixel-scale
  handling, active-tab checks and capture queuing.
- Reported incomplete/blocked captures as failures rather than exporting silent gaps.
- Restored scroll positions and changed styles after captures or errors.
- Removed the floating stop control that covered page content.
- Reorganized popup actions while keeping tokens and Design review visible.
- Added capture fixtures for fixed/sticky layouts, scaling, virtualized content,
  iframe crops, cancellation and failures.

## 0.2.1 — Local development · 3 December 2026

- Established a working recovery baseline from the installed 0.2.0 extension.
- Made light the default and added Light / Dark / System preferences.
- Softened dark surfaces and improved accent contrast.
- Added explicit menu/inspector close controls, outside-click and Escape handling.
- Checked the historical TypeScript build and both of its browser outputs; this
  did not establish current Firefox compatibility.

## 0.2.0 — Recovered published version

The installed Edge package confirms version 0.2.0. Its indexed store record gives
an update date of **15 August 2026**. The recovered build includes the element
inspector, design-token checks, page health, audits/consistency checks, image tools,
colour picking and screenshots. This is a feature inventory, not a claim that all
of those features were introduced in this release.

Compared with the recovered 0.1.0 manifest, the 0.2.0 manifest includes global colour
picker and full-page screenshot shortcuts and no longer requests the `tabs`
permission. The exact release in which each change first appeared is unknown.

## Before 0.2.0 — Incomplete release history

A [third-party Edge listing history](https://chrome-stats.com/d/ofiocjcgdalcpcmnlhdhdngcciglnbio)
records a transition from **0.1.7 to 0.2.0**. We have not recovered the 0.1.7 source
or package, so there is no verified feature-by-feature changelog for it or the
other intervening versions. This external record is not an original release note.

## 0.1.1 — Backup version confirmed

A previously inspected deleted backup contained source, an extension manifest and
Chrome/Firefox/source packages labelled 0.1.1. Its original release notes and a
verified feature diff are unavailable. No release date or feature additions are
assigned here.

## 0.1.0 — Earliest recovered source

The TypeScript project in `specter/` is labelled 0.1.0. Its available source includes:

- Hover inspection of layout, typography, spacing, colours and contrast.
- Token import/detection and per-element/page comparison tools.
- Page-health, audit and component-consistency checks.
- Element comparison, CSS/Tailwind copying and image/export tools.
- WXT build configuration for Chromium and Firefox.

These features are present in the recovered snapshot; there is no original Git
history proving when each was added. Some development may have occurred without
updating the version field. This is the start of the available record, not a
reconstructed account of every original release.
