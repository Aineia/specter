# Working on Specter

- Current code: `recovery-source/`. The recovered Edge 0.2.0 assets in
  `recovered-specter-0.2.0/` are build inputs; preserve that baseline.
- `specter/` is the older 0.1.0 WXT project. Its package lock supplies the build
  dependencies. Its WXT build commands do **not** build the current extension.
- Install: `npm ci --prefix specter`. Build: `node build-recovery.mjs` or
  `node build-recovery.mjs --firefox`. Version lives in `build-recovery.mjs`.
- Checks: `npm ci --prefix qa && npm test --prefix qa`. Tests use real DOM and
  screenshot pixels with mocked browser APIs. `node qa/firefox-native.mjs`
  separately tests a temporary add-on when Playwright Firefox can launch.
  `node qa/chromium-native.mjs` tests the real unpacked build in isolated Edge.
  Distinguish fixture checks, native checks and store validation in reports.
- Package: `node package-release.mjs`. Generated `Specter-publish/` contains
  browser ZIPs, unpacked folders, reviewer source and upload instructions.
  Packages are local artifacts, never committed. No store upload is automatic.
  Before handoff, verify ZIP manifests/checksums and remove regenerable test outputs;
  keep Specter-publish as the single current upload folder.
- Use the shared `lucide-icons.js` paths for every UI icon; keep the Specter logo.
- Keep the popup 362px wide. Use Lucide, 14px readable content/control text,
  12px supporting metadata, light default and accessible dark colours.
- Native action popups cannot paint outside their own browser window. Close
  after a successful page selection; preserve results in local storage.
- Highlights must validate document identity. Font markers group matching text
  by its containing text block, batch DOM writes and redraw only visible rectangles on animation
  frames. Never promise a universal ideal font size or treat discovered tokens
  as an approved reference without confirmation.
- Keep exploration separate from the approved reference. Scanning page values
  must never replace imported tokens automatically. A user can explicitly save observed
  values as the reference for that origin. Keep each site’s reference separate. Colour comparisons need a known background
  and a readable candidate; images/layers are unknown, never an automatic pass.
  Schema 2 invalidates older unsafe saved colour comparisons.
- Page tools share cleanup through `interaction.js`. Opening the popup ends
  picking; changing tools cancels the previous picker/selection. Cancel pending
  picker startup too. Batch pixel reads and redraw per animation frame; suspend
  active tools in hidden tabs. Avoid periodic full-page scans.
- Inspector token copying exports only matching approved-reference values as JSON;
  no raw CSS fallback or inferred variable bindings. Compare uses shared Lucide
  controls, releases the panel for element B and cancels back to A with Escape.
- SVG/media hit testing may inspect a bounded wrapper subtree for pointer-events
  none media; do not mutate site styles or scan the full document per pointer move.
- Run audit is the main Design review action; the accessibility overlay is an
  optional secondary control. Pinned inspector selection requires an explicit unpin.
- Font families belong to page-style exploration. Clean review results use a
  green, scoped success state; zero findings never means a full accessibility pass.
- Image actions use bounded source fetches and full encoded pixel dimensions.
  Confirm clipboard writes before success feedback; never save partial captures
  or label fallback PNG as WebP. `qa/image-actions.mjs` tests native clipboard and
  download bytes in an isolated Chromium profile.
- Firefox has no Chromium debugger API. Its build substitutes a no-op state
  adapter and explains that state simulation is unavailable. Preserve the
  existing published Firefox extension ID when packaging updates.
- Update README/CHANGELOG when behaviour or release steps change. Keep this file
  short and current. The owner requested commits and pushes to Aineia/specter
  after verified changes; never include local planning notes or credentials.
- Publish GitHub releases for meaningful feature batches, not each small fix.
  Keep patch work in commits/CHANGELOG and current local packages; do not delete
  old tags or break historical downloads. RELEASES.md provides grouped highlights.
- GitHub Releases provides the public version timeline. Tested Chromium releases may be stable; experimental builds remain
  pre-releases. Firefox runtime status must stay explicit; attach browser ZIPs, matching source, checksums and upload notes.
  Use existing verified tags and never invent missing historical releases.
- Creator and official maintainer: **Enea Papa**, GitHub @Aineia. Use the full
  name in current credits and manifests; preserve historical and third-party notices.
- Distribution: Edge/Firefox stores, Chromium beta ZIPs on GitHub. No Chrome
  Web Store submission is planned. `docs/` hosts the public feature guide;
  test it with `node qa/launch.mjs`. Keep store and beta claims distinct.
- Findings use singleton sections or accordions for multiple results; only the
  first multi-result group starts open. The page reviewer keeps the full grouped
  session after popup close. Accessibility guidance must state its scope and dismiss.
- Review category counts represent affected elements, with one category-local
  counter on the page. Use category arrows and a bounded timeline list, no dropdown.
- Screenshot progress requests foreground focus in its own extension window; window close or Escape
  cancels the original tab capture. Clean up on completion, navigation and tab close.
- Picker Space pauses/resumes; 0 copies the main pixel and 1–4 nearby samples.
  Keep nearby swatches beside the magnifier and freeze their positions on pause.
  Hover shows the sampled pixel in a small zoom dot; avoid a persistent Main badge.
  Cancel RAF work while paused. Reuse overlay-controls.js for icon-button states.
  Use one readout for main/nearby hex and copy feedback, anchored to the active
  colour. Swatches need hover/press/focus and temporary copied-check states.
  Picker swatches and toolbar use shadow roots to isolate page CSS; centre digits
  explicitly with zero padding and fixed border-box dimensions.
  The Nearby helper floats with a measured 12px gap; use its actual dimensions
  and avoid the viewport edge, magnifier and toolbar rather than a fixed offset.
- Token checking keeps the paste field visible and combines save/check in one
  action. Exploration never becomes a reference automatically; all value groups
  start collapsed. The page-style dialog groups values; raw CSS names are advanced.
- CSS variables open in a searchable page dialog, with native focus containment,
  Escape/close/backdrop dismissal and snapshot identity validation. No rescans on search.
- CSS token names/links come from readable CSSOM declarations. Shared computed
  values are candidates, not proof of bindings or semantic/component roles.
  Preserve CORS limits and collection caps. Test `qa/review-experience.mjs`.
- Header controls must not be aria-hidden while focused. Hide inactive controls
  natively and move focus to their visible counterparts when toolbars change.
- Page review hides callouts for hidden, removed or off-screen targets, keeps the
  selected timeline row visible, and moves its panel away from the target. Saved
  audits become stale after viewport/DPR changes.
- CSS state previews serialize debugger operations and clear prior forced nodes.
  Active includes hover; ancestors receive hover/active or focus-within. Responses
  carry request IDs so older replies cannot reset a newer choice. No click events.
- `qa/RECORDING.md` documents the local slow-resource/token recording fixture.
  Keep that example separate from the public feature guide.
- Page review follows selected-element resize, mutations and related animations.
  Throttle redraws, disconnect observers on close, and keep callouts dismissible.
- Interface review and token matching share one showcase section (#review);
  keep the #tokens deep link without a duplicate section.
- Showcase sections live in docs/index.html; docs/SHOWCASE.md explains image slots.
  Use the Base UI neutral palette, a rail/sidebar scroll marker, and empty media
  slots configured in docs/media.json. No interactive inconsistency demo.
  Sidebar selection is borderless with a subtle grey fill and a 160ms marker.
  Hold the clicked selection during smooth scrolling; respect reduced motion.
  Keep videos user-controlled, pause other recordings on play, reserve their
  dimensions, and test qa/launch.mjs.
- Generated uploads contain current files only. Move older ZIPs and local notes
  to ignored Specter-archive/; preserve source and required recovered build assets.
- CI checks PRs or explicit dispatches, not every push. Fix failures; do not
  manually dispatch for each cosmetic tweak. UI assertions must wait for transitions.
- Specter is free and open source under Apache 2.0. Branding reserved. Focus on adoption and community contributions.
  Preserve third-party notices and don't rewrite earlier release history.
