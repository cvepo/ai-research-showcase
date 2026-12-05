import { mkdir, stat, writeFile } from "node:fs/promises";

const output = new URL("../dist/client/", import.meta.url);
const home = "/ai-research-showcase/";
const index = await stat(new URL("index.html", output));
if (!index.isFile() || index.size === 0) throw new Error("Pages home was not prerendered");

function document(title, href, redirect = false) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" href="${home}favicon.svg">
    <title>${title} · CodeSwitch Bench</title>
    ${redirect ? `<meta http-equiv="refresh" content="0; url=${href}">` : ""}
  </head>
  <body>
    <h1>${title}</h1>
    <p><a href="${href}">Continue to CodeSwitch Bench</a></p>
  </body>
</html>
`;
}

await writeFile(new URL(".nojekyll", output), "");
await writeFile(new URL("404.html", output), document("Page not found", home));

for (const [route, hash] of [
  ["benchmarks", "round1"],
  ["dataset", "patterns"],
]) {
  const dir = new URL(`${route}/`, output);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL("index.html", dir), document("Page moved", `${home}#${hash}`, true));
}
