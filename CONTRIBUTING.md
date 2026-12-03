# Contributing to Specter

Specter was created by **Enea Papa**, who maintains the official project and
releases. Contributions are welcome and credited to their authors.

Thanks for taking a look. A useful bug report, a small fix or a careful browser
test can help as much as a new feature.

## Before making changes

Read the [README](README.md) for setup and the [changelog](CHANGELOG.md) for
context. Current code lives in `recovery-source/`; `specter/` is the older source,
not the current extension implementation.

For a larger feature or layout change, open an issue first so we can agree on
the problem and avoid duplicate work. For a small, clear fix, a pull request is
fine.

## Reporting a bug

Tell us which browser and Specter version you used, what you did, what happened,
and what you expected. A public test page or a small reproduction helps.
For preview apps, mention whether the issue happens in the editor, an embedded
preview or a separate tab.

Don't post private page content, access tokens or signed URLs. Crop screenshots
and remove sensitive details before attaching them.

## Sending a change

Keep a pull request focused on one problem. Describe the resulting behaviour and
how you checked it. Update `CHANGELOG.md` under **Unreleased** for a user-visible
change, and add a regression test when fixing behaviour that could break again.

Run the relevant tests from the README. Changes to the popup, page interaction
or screenshot flow also need a sideloaded browser check when possible. If you
couldn't check a browser or a permission path, say so in the pull request.

Don't edit `recovered-specter-0.2.0/` just to fix current behaviour; it is the
baseline used by the build. Change the working modules or build script instead.
Don't commit `node_modules`, generated builds, credentials or test screenshots.

## Code and design

Prefer clear names and small modules as recovered code is improved. Keep the
popup width stable, use the existing action styles and Lucide icons, and check
light and dark themes. New information should help someone locate or understand
a finding, rather than add another button or score.

## Licence

Contributions intentionally submitted for inclusion in the Apache-licensed core
are provided under Apache 2.0 unless explicitly stated otherwise, as described
in section 5 of that licence. You keep copyright in your work. There is no
copyright-assignment requirement or separate contributor agreement currently.

Only contribute code or assets you have the right to submit. Keep third-party
notices intact. The project's open-source code licence does not grant rights
to its reserved branding; see [LICENSING.md](LICENSING.md).
