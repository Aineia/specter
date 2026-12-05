# Specter review notes

## UX, product and logic audit — 5 December 2026

A second agent reviewed reference continuity, scan claims and page navigation.
Fixed comparison loss after popup close, stale reference lists, noncanonical
reference fingerprints after browser storage serialization, stale results after
invalid scans, and concurrent reference-map mutations through a shared Web Lock.
Stored comparison reports validate document identity and reference contents before
restoring and are removed when the tab closes. Reports store scales once and omit
the unused stylesheet graph to reduce duplicated local data.

Removed clean success banners for partial/skipped checks and distinguished absent
check targets. Supported SVG-title control names and accessible/decorative images
no longer trigger missing-name/alt findings. Reference editing preloads its values
and offers Cancel. Saving a page-derived reference reads fresh values and validates the document identity.
Automatic review-panel collision relocation now occurs during selection changes,
rather than repeatedly during animation tracking.

Native Edge verifies reopening a comparison, cross-site reuse, four-reference
limits and deletion. Accessibility fixtures cover valid naming patterns as well
as failures. A real user study and Firefox native runtime verification remain
outstanding; this audit does not establish a usability score or WCAG conformance.


## 0.6.0 local upload candidate — 5 December 2026

The full npm regression suite passed after migrating obsolete popup-tab journeys
to the current setup flow and native reference tests. Coverage includes rendered
pixels, screenshot failure/cancellation, clipboard bytes, WebP/SVG exports,
responsive callouts, page-style dialogs, CSS state previews and storage cleanup.
Native Edge additionally checks reference naming, explicit cross-site reuse,
reference manager deletion, the four-site cap and reuse after freeing a slot.
Settings reads now reject stale asynchronous responses during rapid tool changes.
The reference payload limit is 256 KB. References stay local and each site opts
into reuse explicitly.

Firefox build/lint verification is separate from runtime verification. Native
Firefox still fails during profile startup before loading the add-on. Store review
and Firefox manual runtime testing remain outstanding.


## Release 0.5.9 — Final checks · 5 December 2026

A read-only native Edge reproduction on eneapapa.com/about confirmed that desktop
header links disappear at a narrow viewport while their saved callouts remained.
The portfolio was not edited. Browser fixtures now cover responsive disappearance,
manual off-screen scrolling/reveal, removal, timeline scrolling and panel collision.
Viewport/DPR changes invalidate the saved scan's current status.
Native CSS checks cover hover plus active, ancestor hover/focus-within, rapid state
changes and cleanup. Active remains a CSS preview and does not run click handlers.
The local recording fixture was verified with the approved JSON: one mismatched
button, ~1.8s SVG and ~1.2s font, three font families, and no mismatches after its fix.
Nine public recordings load/play; favicon pixels verify a white backing and logo.

Run audit is the main review action; the heading/accessibility overlay is secondary.
Clean-scan tests verify the green scoped result, and suppress green success for
stale snapshots or zero checked elements. Font-category Type icons stay aligned
and do not rotate with the disclosure chevron.

Native inspector checks now verify Compare controls, actual redline PNG download,
close/Escape, clipboard CSS versus matching-token JSON versus literal Tailwind,
missing references, absent matches, denied clipboard writes and percentage radii.
The native fixture also checks direct pointer-events-none SVG selection, adjacent
text selection and hidden SVG exclusion. Clipboard contents are restored afterwards.
Font-family inventories use the existing bounded page-values pass, and preserve
font-specific highlighting. Browser checks cover their new location and the
scope-labelled green clean-scan state. Page-style viewing remains a secondary action.

Token flow now keeps the paste field visible and saves/checks through one action.
Checks retain site confirmation on the explicit check action. Exploration no
longer promotes all observed values into a reference. Popup and page-viewer value
sections start collapsed; the raw CSS variable browser is an advanced view.
Regression covers import errors, translucent values, rem resolution, saved-token
replacement/removal, reference preservation during exploration, and inventory
export marked unapproved. The page-style modal retains identity and cleanup checks.

CSS variables now open in a searchable native page dialog rather than expanding
inside the toolbar popup. Browser fixture checks cover reference navigation,
missing definitions, search/no results, close/Escape/backdrop, narrow screens,
stale-document rejection and tool cleanup. The snapshot is read-only and search
never triggers another page scan. Native Edge also checks the dialog and search.
The showcase checks load/play all nine supplied WebM recordings, confirm SVG
pairing and single-video playback, and test sidebar selection during long scrolls.

Popup, inspector and page-tool icons now share Lucide paths, including close,
copy, navigation and disclosure controls. WebP has a file-image icon and a compact
format label. Existing behaviours and Specter branding are preserved.

Native Edge checks use a temporary profile, cross-origin fixture servers and real
clipboard/download APIs. They verify PNG dimensions, pixels and alpha; exact
original bytes; genuine WebP with alpha; 2x responsive sources; JPEG/SVG/blob and
authenticated images; delayed requests; HTTP/non-image failures; clipboard denial;
unsupported WebP; conversion limits; and element screenshot failure cleanup.
SVG copy/download checks include namespace and computed fill. External SVGs,
including extensionless URLs, copy exact source markup and retain original/WebP exports. The test restores
prior clipboard representations. Deliberate denial/encoder/tile failures are
injected in the extension's isolated world; successful exports use native APIs.

Final checks cover the full fixture/pixel suite, native Edge smoke and media/
sidebar checks. Browser packages, matching source and SHA-256 checksums accompany
the GitHub release. Store submission is separate. Firefox builds are generated,
but native Firefox verification remains blocked on this machine: the test browser
exits with “Could not find profile folder” before loading the add-on. Mozilla lint
found 0 errors and 16 dynamic-HTML warnings (UNSAFE_VAR_ASSIGNMENT). These remain
visible for manual/reviewer assessment; lint does not prove runtime safety.

## Working build 0.5.8 — One copy readout and swatch states

Swatches expose hover, press, focus and copied-check states. One readout follows
whichever main/nearby colour is active; a successful copy replaces its hex text.
The source zoom dot has no second hex label, and no separate copy toast is created.
Stale clipboard responses are ignored; failed copies do not show a success check.

Regression covers unpaused/paused hover, pointer press, rapid out-of-order copies,
clipboard denial, main/nearby switching, one readout and cleanup. Native Edge
checks the actual clipboard, hover/copied states and Escape cleanup in a temporary
profile, restoring the prior clipboard text afterwards. Public releases
will be batched; this working build is packaged locally without a new release
entry. RELEASES.md groups published milestones while preserving old downloads.

## 0.5.5 — Picker, moving reviews and showcase · 4 December 2026

A read-only check of the live eneapapa.com/about page found four unnamed icon
links. Selection and dismissal worked in the probe, while the old passive
callout had no local close button. It now has one and identifies link destinations.
The portfolio itself was not edited.

The review now observes selected targets and a bounded ancestor chain for size,
DOM and relevant animation changes. Draws are throttled to about 30fps for a
single finding and 12.5fps for font selections, and stop after motion settles.
Observers and animation frames are disconnected on dismissal. Inline font
fragments sharing a text block receive one 2px outline instead of nested boxes.

Picker regression covers frozen adjacent swatches, source-pixel zoom dots,
keyboard/main/nearby copying and cleanup. The permanent paused/Main badges were
removed. Tooltips share a thin border and the dark surface.

The GitHub failure was an exact resting-colour assertion during a hover fade.
The check now moves focus/pointer away and waits for the resting state before
asserting it. Checks stay on PRs or manual dispatch; cosmetic commits need no run.

Showcase checks cover sidebar anchors, real palette copying, example artwork,
actual scan/fix/reset and desktop/mobile overflow. Examples are labelled; actual
screenshots can replace their media slots through docs/SHOWCASE.md.

## 0.5.3 — Popup handoffs and visible progress · 4 December 2026

The main and compact Inspect controls had replaced the closing handler. Both now
reuse the same action, and regression tests assert popup closure for each.

The 0.5.2 screenshot test proved PNG output, not progress visibility. Its window
was explicitly opened unfocused. The new build requests focus both on creation
and document readiness, with a 16px labelled track and percentage. Native checks
verify the focus request, live progress, complete image and Escape cancellation.
When the unattended test harness has no OS-focused Edge window, OS focus itself
cannot be asserted; the check reports that distinction. Real OS activation is
not simulated by changing the user's normal browser profile.

Category arrows replace the dropdown. The timeline allows direct selection,
shows the current item and caps rendered rows at 30. Callouts avoid the dock.
Picker checks assert identical swatch-tray bounds across pause, frozen sampling,
correct sample markers and main/nearby copying. Close controls share sizing and
hover/focus behaviour. Settings segments match neutral token-tab styling.

## 0.5.2 — Review controls and capture progress · 4 December 2026

Category badges have matching computed typography. Affected elements use one
category-local sequence; moving past the end advances to the next category.
Generic category prose was removed and specific guidance shortened.

Screenshot progress uses an extension window, outside the capture surface.
Native isolated Edge checks cover the real progress page, stitched PNG output,
Escape cancellation and scroll restoration. Close/navigation cleanup prevents
orphan windows. Browsers that cannot open a progress window retain the in-page
fallback; that fallback still hides briefly during each tile to exclude itself.
Page scrolling remains visible during tiled capture.

Picker tests cover pause/resume, stable frozen samples, nearby sample markers,
main/nearby keyboard copying and cleanup. Pixel reads remain batched on animation
frames; paused mouse movement does not trigger canvas reads. Firefox runtime
verification remains outstanding, separate from Chromium tests.

## 0.5.0 — Guided reviews · 4 December 2026

The new review flow keeps the full grouped result set in the page overlay after
closing the popup. It shows one finding at a time, with category selection,
previous/next controls, scanned values, comparison values and specific guidance.
Multiple matching elements can be cycled within a finding. Changed/missing
nodes report that state instead of pointing to an unrelated element.

Single findings render directly. Groups with several findings use accordions,
and only the first multi-result group starts expanded. Locate hints appear on
hover/focus; result cards are rounded and separated from the category timeline.

The accessibility map now explains heading labels and flagged checks, provides
Close/Escape, and opens a guided sequence. Its scope is heading order, image
descriptions and control names in the current document. It does not claim full
accessibility coverage. A handoff race that could restore the map while opening
a review was fixed and regression-tested.

Page exploration reads actual CSS custom-property declarations, resolved values
and declared var() references. It preserves those names and relationships in
exports. Equal computed values are candidate matches, not proof of winning CSS
bindings or semantic intent. No primitive/semantic/component role is invented
from a variable name. Cross-origin definitions, collection limits and unavailable
declarations are disclosed. Collection is bounded and triggered by the user.
Modern colour functions remain distinguishable; unsupported wide-gamut values
are not clipped into misleading reference matches.

Validation includes the new review-experience suite, existing UI/workflow and
colour-context checks, 19 rendered capture cases, and a native Edge installation
check. New cases cover singleton/multi-result groups, cross-category navigation
with the popup closed, accessibility close/Escape and zero-flag copy, blocked
stylesheets, named aliases, modern colours and 360px callout positioning.
The public demo now contains a real three-name CSS reference chain.

Firefox native runtime verification and complete token-binding enforcement remain
outstanding. Earlier review details follow for historical context.

## 0.4.1 review

Reviewed 3 December 2026. This records implementation checks and an internal UX
review, not a user study or a claim that every website works.

## Verdict

Specter is useful for investigating a page and checking a fix. It is not yet a
comprehensive accessibility auditor or a project-wide regression platform.
The most damaging issue was a convincing-looking recommendation without enough
evidence: a majority text colour could be suggested against the wrong background.
That behaviour has been corrected; uncertain cases are deliberately omitted.

## Bugs addressed

| Finding | Result |
|---|---|
| Dark text suggested for a dark/image-backed component | Colour checks require comparable, known solid contexts and readable candidates. Images, gradients, alpha, blending and overlays are skipped. |
| Suggested smaller type could require stronger contrast | Candidate font size is checked against the target text/background before inclusion. |
| Old saved findings could restore unsafe suggestions | Scan schema changed; older results require a fresh scan. |
| Inspector could label guessed background contrast as a pass | Uncertain backgrounds now say they cannot be measured reliably. Nearest palette/size values are not presented as automatic replacements. |
| Exploring values could overwrite imported tokens | Page inventory and approved reference are separate. Replacing the reference requires an explicit action. |
| Fractional text sizes were rounded before comparison | Reference matching preserves decimals with a small tolerance. |
| Imported rem sizes assumed a 16px root | CSS and JSON size imports resolve rem against the active page root, or report that resolution is unavailable. |
| Alpha was lost during token parsing | Transparency is preserved; unsupported/translucent comparison values are explicitly skipped. Empty unsupported imports show an error. |
| Picker stayed active across actions | Opening the popup, selecting a finding, starting capture or inspecting ends picking. Pending startup is invalidated; canvases, feedback and listeners are cleaned up. |
| Picker processed every mouse event and repeatedly rebuilt swatches | Drawing is coalesced per animation frame. Nearby sampling uses one pixel block, unchanged swatches are reused, and hidden tabs suspend active tools. |
| Highlight border crowded the element | A 4px border sits 2px outside it; the existing fill remains. |
| Missing font icon rendered as an alert | The local Lucide Type asset is included and tested. Inspect uses a pointer; scans use scan lines. |
| Dense, repetitive setup and padding copy | Removed the three-step tutorial. Repeated padding is displayed as CSS shorthand, and singular element counts are corrected. |
| Large scans repeatedly traversed the same siblings | Sibling indexes are cached while generating selectors. |

The contrast thresholds used for known text/background pairs follow the
[W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).
Passing that limited calculation does not establish WCAG conformance.

## UX review

- **First use:** Explore this page provides a direct action with no reference
  setup. Results distinguish used values from an approved design system.
- **Working with a library:** Use your tokens provides import and a single
  comparison action. Change reference contains the less frequent management work.
  The chosen mode is remembered.
- **Understanding a value:** Colour swatches and element counts support page
  location. Colours use a compact grid; other categories collapse independently.
  Values can be exported without turning them into a reference.
- **Understanding a finding:** Actual/common values, specific guidance and Show
  on page explain the evidence. Style variations are separate from accessibility
  checks. Padding values no longer repeat four identical numbers.
- **Working in limited space:** The popup stays 362px wide, with a compact scroll
  toolbar and bounded menus. Successful page selections close the native popup
  so it cannot cover the callout. Highlights have a space-aware arrow callout.
- **Controls:** Inspect, Scan, capture and reference management have separate
  roles. Keyboard tabs, focus indication, dismissal and theme switching are checked.

The remaining UX weakness is the amount of information in a narrow popup. The
next substantial navigation change should be evaluated as a persistent workspace
for results, rather than adding more permanent buttons to this popup.

## Validation

- Chrome-rendered UI and workflow checks: light/dark/System themes, menu bounds,
  keyboard dismissal, token import/exploration/reference separation, saved scans,
  value/font location, picker copying and explicit exit.
- Thirteen colour/type context cases cover the reported dark-background failure,
  unsafe majority colours, gradients/images, opacity, pseudo-element overlays,
  valid solid comparisons and text-size contrast changes.
- A 2,000-element fixture completes within the test's 5-second bound; one local
  run measured 106ms. This is a fixture measurement, not a benchmark for all sites.
- Nineteen screenshot cases check real rendered pixels, nested scroll areas,
  preview cropping, limits, cancellation, failure cleanup and capture sequencing.
- Native Edge smoke test: actual temporary extension installation, popup,
  permissions, scripting, local storage, content messaging, highlights and a full
  stitched PNG download. One run produced a 992 × 1356 PNG. Native capture tests
  use the actual browser viewport, because emulated CDP dimensions can differ
  from `captureVisibleTab` output.
- Resource fixture: 600 mouse events produced two pixel reads; five picker open/close cycles retained 274 KiB of JS heap after GC; idle renderer work measured 0.5ms over 700ms after cleanup. These are local fixture measurements, not a guarantee for every machine or page.
- Visual inspection covers the token modes, typography, icons, spacing and menu
  screenshots in `qa/artifacts/` (local artifacts, not committed).

Run `npm test --prefix qa` and `node qa/chromium-native.mjs` after building.

## Remaining issues and product gaps

1. **Firefox runtime verification:** its test browser fails at profile startup
   before loading the add-on. Manifest lint is a separate check, not proof of
   runtime behaviour. Firefox store review also needs to assess the disclosed
   missing original 0.2.0 authoring source and dynamic HTML warnings.
2. **Partial accessibility coverage:** missing descriptions/names and supported
   solid-colour checks do not replace keyboard, focus-order, semantics, screen
   reader or full WCAG testing. Layered backgrounds need visual investigation.
3. **Token membership is not token usage:** current reference checking compares
   solid colours, text sizes, positive pixel spacing and corner radii. It does not
   prove that code uses `var(--correct-token)` or enforce semantic roles. The UI states that coverage. Exploration inventories active
   rendered values, not unused tokens, all breakpoints or hidden component states.
4. **Bounded local references:** save up to four site reference records. Cross-site
   use is explicit; identical copies appear once in the chooser. This is not a
   shared team library or automatic cross-site governance.
5. **Review history is tab-local:** closing the popup preserves results; closing
   the tab removes its review/health/inventory records. A durable project baseline
   and multi-page comparison are still needed for future regression workflows.
6. **Bounded coverage:** scans cap element counts; fonts keep up to 500 references
   and individual value samples up to 50. Highlight counts explain sampled results.
   Closed shadow roots, restricted frames and virtualised/unmounted content cannot
   be treated as fully inspected. Test real editor previews before claiming support.

The next priorities are reliable project baselines and verified token bindings.
More summary scores or additional audit buttons would not resolve these gaps.

## Final upload regression — 5 December 2026

Full fixture suite, native Edge checks and showcase checks passed on the final
0.6.0 source. Image exports, clipboard failures, capture pixels/cancellation,
reference persistence/deletion and actionable difference locations were covered.
Firefox native startup still fails before loading the add-on; its runtime
verification remains required before store submission.

Reload shutdown regression: Escape after runtime invalidation skips storage;
read/write invalidation races finish without the expected-context warning.
Ordinary storage failures remain visible. `node qa/workflow.mjs` passed.

Native reload regression (`node qa/reload-native.mjs`): real runtime reloads
with an open inspector, Escape on the detached script, refreshed page reinjection
and persisted stop are checked twice. No invalid-context warnings or page errors.
The native reload check passed in Edge. Installed Chrome did not start an
extension service worker in the isolated command-line test, so this run does
not establish native Chrome reload coverage.
