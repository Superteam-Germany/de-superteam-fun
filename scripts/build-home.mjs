import { readFile, writeFile } from "node:fs/promises";
import { build } from "vite";
import { renderBody, renderGuide } from "./render-home.mjs";

// Keep the standalone page's head, analytics and styles intact. React renders
// the same initial tree here and in the local browser bundle.
const pagePath = "public/site/home.html";
const page = await readFile(pagePath, "utf8");
const root = /<div id="root">[\s\S]*?<\/div>(?=\s*<!-- End generated homepage -->)/;
if (!root.test(page)) throw new Error("Missing homepage root or end marker");
const html = page.replace(root, () => '<div id="root">' + renderBody() + "</div>");

const outDir = "public/site/home-assets";
await build({
  configFile: false,
  envDir: false,
  publicDir: false,
  base: "/site/home-assets/",
  css: { postcss: { plugins: [] } },
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: "src/home/client.mjs",
      output: { entryFileNames: "home.js" },
    },
  },
});

const licenses = await Promise.all(
  [
    "react/LICENSE",
    "react-dom/LICENSE",
    "scheduler/LICENSE",
    "swr/LICENSE",
    "use-sync-external-store/LICENSE",
    "clsx/license",
    "react-tweet/license.md",
    "@paper-design/shaders/NOTICE",
    "@paper-design/shaders/LICENSE",
  ].map(async (file) => file + "\n" + (await readFile("node_modules/" + file, "utf8"))),
);
await writeFile(outDir + "/licenses.txt", licenses.join("\n\n"));
if (page !== html) await writeFile(pagePath, html);
await writeFile("public/llms.txt", renderGuide());
