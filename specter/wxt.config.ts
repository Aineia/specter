import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  vite: () => ({ plugins: [tailwindcss()] as any }),
  manifest: {
    name: "Specter — design inspector",
    description:
      "Hover any element to see spacing, type, colour, contrast, grid + design-token fidelity. DevTools, reimagined for designers.",
    author: "Eni — eneapapa.com" as any,
    homepage_url: "https://eneapapa.com",
    permissions: ["storage", "activeTab", "scripting", "tabs", "debugger"],
    host_permissions: ["<all_urls>"],
    commands: {
      "toggle-inspect": {
        suggested_key: { default: "Ctrl+Shift+Y", mac: "Command+Shift+Y" }, // avoid Ctrl+Shift+I (DevTools)
        description: "Toggle the Specter inspector",
      },
    },
    browser_specific_settings: {
      gecko: { data_collection_permissions: { required: ["none"] } },
    } as any,
    web_accessible_resources: [
      { resources: ["fonts/*.woff2"], matches: ["<all_urls>"] },
    ],
  },
});
