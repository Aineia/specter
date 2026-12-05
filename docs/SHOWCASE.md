# Specter feature page

Published from this folder to https://specter.eneapapa.com/ through GitHub Pages.
The addon release is separate; website edits do not need a new addon version.

## Add an image or video

1. Put your file in `assets/media/`, for example `inspect.webp` or `colours.mp4`.
2. Edit the matching entry in `media.json`:

```json
"colours": {
  "src": "assets/media/colours.mp4",
  "type": "video",
  "poster": "assets/media/colours-poster.webp",
  "alt": "Pausing Specter’s colour picker and copying a nearby sample",
  "caption": "Space pauses sampling. Hover a swatch to locate its source pixel."
}
```

For an image use `"type": "image"` and leave `poster` empty. A video can be MP4
or WebM. MP4 is a practical default for screen recordings. Videos have native
controls, play inline, preload metadata only, and do not autoplay. `poster` and
`caption` are optional. `alt` describes the capture for assistive technology.
An empty `src` leaves the placeholder visible; a failed media load restores it.

Slots: `inspect`, `images`, `image-palette`, `svg-markup`, `svg-icon`, `colours`,
`tokens`, `page-tokens`, `screenshots`, `health`.

Ten edited recordings are supplied as VP9 WebM (30fps, up to 1920px wide), with
posters. Inspect is the first section’s recording. Colour picking and image palettes share the Colours section. Image downloads
and both SVG clips share Images & SVG, directly after Colours. Videos within
each section use an equal-width grid that stacks on mobile. Starting a recording pauses
other recordings; nothing autoplays. Original MOV files remain outside the repo.
Use a short recording of the actual action; keep private page data out.

GitHub Pages serves static assets, including these media files. Keep clips
compressed, preferably under 10–20 MB. Regular GitHub files over 100 MiB are
blocked, and Git LFS cannot be used with GitHub Pages. For larger recordings,
use an externally hosted direct video URL in `src`.

- https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
- https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage

For repeatable performance and token recordings, see [the local recording guide](../qa/RECORDING.md).
It is a local QA fixture, not a public interactive demo.

Interface review and token checking share one section without an empty audit-video placeholder, with the original `#tokens`
deep link retained. The new tokens.mov recording shows page references alongside the imported-token
recording in a two-column grid. The token and page-health recordings are configured
through the existing `tokens` and `health` media slots.

## Maintain the page

- `index.html`: copy, sections and links.
- `showcase.css`: neutral Base UI palette and rail-based sidebar styling.
- `showcase.js`: active-marker animation, mobile navigation and media loading.
- `media.json`: only file URLs, types, descriptions and captions.

Run `node qa/launch.mjs` before pushing. It checks navigation, mobile behaviour,
reduced motion, links and image/video loading. Push to main to publish `docs/`.
Keep Enea Papa’s creator credit and the official store links.
