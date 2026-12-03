import { cpSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "./specter/node_modules/esbuild/lib/main.js";

const root = new URL("./", import.meta.url);
const path = (relative) => fileURLToPath(new URL(relative, root));
const output = path("Specter-test-chromium");
// Only this generated test directory is replaced. The recovered store copy and
// original 0.1.0 TypeScript project remain unchanged.
rmSync(output, { recursive: true, force: true });
cpSync(path("recovered-specter-0.2.0/0.2.0_0"), output, { recursive: true });
rmSync(`${output}/_metadata`, { recursive: true, force: true });
const manifest = JSON.parse(readFileSync(`${output}/manifest.json`, "utf8"));
delete manifest.key;
delete manifest.update_url;
delete manifest.browser_specific_settings;
manifest.name = "Specter — local test";
manifest.version = "0.3.3";
manifest.version_name = "0.3.3 local test";
for (const script of manifest.content_scripts || []) {
  script.match_about_blank = true;
  script.match_origin_as_fallback = true;
}
writeFileSync(`${output}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
await build({ entryPoints: [path("recovery-source/popup.js")], outfile: `${output}/chunks/popup-BZtk59Dy.js`, bundle: true, format: "esm", legalComments: "inline" });
await build({ entryPoints: [path("recovery-source/content.js")], outfile: `${output}/content-scripts/content.js`, bundle: true, format: "iife", legalComments: "inline" });
await build({ entryPoints: [path("recovery-source/background.js")], outfile: `${output}/background.js`, bundle: true, format: "iife", legalComments: "inline" });
cpSync(path("recovery-source/LUCIDE-LICENSE"), `${output}/LUCIDE-LICENSE`);
for (const file of ["LICENSE.txt","NOTICE","LICENSING.md","BRANDING.md","THIRD_PARTY_NOTICES.md"]) cpSync(path(file), `${output}/${file}`);
cpSync(path("licenses"), `${output}/licenses`, { recursive: true });
const css = `${output}/assets/popup-yBPbHFaX.css`;
writeFileSync(css, readFileSync(css, "utf8") + "\n" + readFileSync(path("recovery-source/popup-overrides.css"), "utf8"));
const html = `${output}/popup.html`;
writeFileSync(html, readFileSync(html, "utf8").replace('class="dark"', 'data-theme="light"'));
console.log(`Built local Chrome/Edge test extension: ${output}`);
