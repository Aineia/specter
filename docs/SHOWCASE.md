# Updating the Specter showcase

The public page lives in `index.html` and is published through GitHub Pages at
https://specter.eneapapa.com/. The portfolio itself is a separate project.

Each feature has a `figure.preview[data-media-slot]` with an example and caption.
Slots: inspect, images, colours, tokens, review, health, shortcuts.

To add a real screenshot:

1. Save it under `assets/screenshots/`, using a short filename such as `images.webp`.
2. Replace that slot's `.preview-body` with an `<img>` pointing to the file. Give
   it descriptive alt text, actual width/height, `loading="lazy"`, and styles
   `display:block;width:100%;height:auto`.
3. Update the caption to explain what the real capture shows. Remove the Example
   label if it is now an actual Specter capture. Keep private page data out.
4. Run `node qa/launch.mjs`, then commit/push. GitHub Pages publishes `docs/`.

The current visual examples are labelled. The artwork palette copies real colour
values; the inconsistency demo is scanned by the actual extension engine.
Do not replace an illustrative panel with invented performance or audit claims.
