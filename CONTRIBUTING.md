# Help improve Specter

Found a bug, have an idea, or want to help with the code? You’re welcome here.
Specter is created and maintained by **Enea Papa**. Contributors get credit for
their work.

## Share an idea or report a bug

**No GitHub account?** [Email Enea](mailto:revonatio@gmail.com?subject=Specter%20feedback)
at **revonatio@gmail.com**, or use **Settings → Send feedback** in Specter.
A few sentences are enough. You don’t need a technical write-up.

**Prefer GitHub?** [Suggest an improvement](https://github.com/Aineia/specter/issues/new?template=improvement.yml)
or [report a bug](https://github.com/Aineia/specter/issues/new?template=bug.yml).
You’ll need a GitHub account; reports there are public.

For an idea, tell us what you’re trying to do and what would make it easier.
For a bug, include your browser, Specter version, what happened and what you
expected. A screenshot or public example helps, but isn’t required. For embedded
previews, mention whether you were inspecting the editor or the preview.

Remove private page content, passwords and access tokens before sending anything.

## Contribute code

Start with the [development guide](DEVELOPMENT.md) for setup and testing. Current code lives in
`recovery-source/`. The older `specter/` project supplies build dependencies;
its own build commands don’t build the current extension.

For a bigger change, discuss it in an issue or email first. Small fixes can go
straight to a pull request. Keep each pull request focused on one problem:

- Explain what changed and how you checked it. Say which browsers you tested.
- Run the relevant checks from the development guide; test page tools in a sideloaded build.
- For a visible change, add an **Unreleased** changelog entry. Add a regression
  test where it helps prevent the bug returning.
- Reuse the existing controls and Lucide icons. Check light and dark themes.

Keep the recovered baseline intact. Don’t commit generated builds, dependencies,
credentials or test screenshots.

## Credit and licence

You keep copyright in your contributions. Code submitted to the
project is covered by Apache 2.0 unless you explicitly state otherwise. There’s no
separate contributor agreement or copyright assignment.

Only submit work you have the right to share, and preserve third-party notices.
Specter’s name and branding are reserved; see [LICENSING.md](LICENSING.md).
