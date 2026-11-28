import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");

const marker =
  '<script src="vendor/react.production.min.js"></script>\n' +
  '<script src="vendor/react-dom.production.min.js"></script>\n' +
  '<script src="app.js"></script>';

const inline = [
  read("vendor/react.production.min.js"),
  read("vendor/react-dom.production.min.js"),
  read("app.js")
]
  .map((code) => code.replace(/<\/script/gi, "<\\/script"))
  .map((code) => `<script>\n${code}\n</script>`)
  .join("\n");

const shell = read("index.html");
if (!shell.includes(marker)) {
  throw new Error("Script marker not found in index.html");
}

const html = shell.replace(marker, () => inline);

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "index.html"), html);
console.log("Built dist/index.html (" + (html.length / 1024).toFixed(1) + " KB)");
