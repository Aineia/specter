# Recording Specter

Run `node qa/recording-demo.mjs` from the repository root, then open
http://127.0.0.1:4174 in the browser running your current unpacked Specter build.
This local test page is separate from the public feature guide.

## Page health

1. Load the page and wait for its image and font to finish loading.
2. Open Specter, run Page health, and expand Slowest resources.
3. `slow-preview.svg` waits about 1.8 seconds and the font waits about 1.2 seconds.
   Select the image's Show on page action to connect the request to its content.
4. Open the fixed example through the page footer and re-scan for a faster comparison.

The delay is intentional server latency. Slow does not automatically mean a bad
file: network, server response and download all contribute to request duration.
[Chrome's timing guide](https://developer.chrome.com/docs/devtools/network/reference#timing-explanation)
explains the distinction. Font families now live under Design tokens → Explore
this page; font count alone is not an error. The fixture uses Demo Sans, Georgia
and monospace so you can highlight each one's text.

## Tokens

1. Copy the full contents of [recording-tokens.json](recording-tokens.json).
2. In Specter choose Design tokens → Use your tokens, paste, then Check page.
3. The Export data button intentionally uses orange `#d97706` and `19px`, which
   are absent from the approved set. Its neighbours use brand purple and `16px`.
4. Show the difference on the page. Stop inspecting if needed, click Load fixed
   example in the footer, then Re-check page. The fixed button matches the reference.

Colours and text sizes are checked. Spacing and corners are saved/exported but
aren't checked yet. The page-style inventory remains separate from the approved set.
The fixture's fix link belongs to the test page; Specter does not edit site code.
