# Specter privacy

Updated 5 December 2026.

Specter processes inspected pages and screenshots on your device. It has no
accounts, analytics or service that receives your inspected page content.

Settings, imported design tokens and approved references are saved in local
extension storage. Saved references include a user-selected name and site origin.
Specter allows up to four saved site references, with a 256 KB limit per reference.
You can explicitly apply a saved reference to another site or delete a saved reference from all sites using it. This data stays in your browser. Interface reviews, page-value inventories and Page health results are also saved
locally per tab so you can reopen the popup. They can include page URLs, element
selectors, short text excerpts, styles, CSS custom-property names and definitions, variable
references, and resource URLs. Tab-specific results
are removed when that tab closes. Removing the extension removes its storage.

Colour sampling and screenshots use captured page pixels locally. Downloaded
screenshots and reports stay wherever you save them. Reports contain findings
and element details, so check them before sharing. The report's main page URL
omits query strings and fragments; page text and selectors may still be private.

Specter uses storage for preferences and results, scripting and site access for
inspection and highlights, and active-tab access for user-requested captures.
Clipboard-write access supports explicit copy actions, including PNG images;
Specter does not request clipboard-read access. Image exports can fetch the
selected image from its original server, using normal browser credentials when
needed. No image is sent to a Specter service.
Chrome and Edge also request debugger access to simulate hover, focus and active
states. Firefox omits that feature and permission. Site access can be changed in
your browser's extension settings.

Opening a resource link, feedback email or creator link uses your browser or
email application normally. These are explicit user actions.

Questions: revonatio@gmail.com · [eneapapa.com](https://eneapapa.com)
