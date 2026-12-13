import { cpSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
const root = "dist/kit";
for (const file of readdirSync(root).filter(
  (name) => name.endsWith(".js") || name.endsWith(".ts"),
)) {
  const path = root + "/" + file;
  writeFileSync(
    path,
    readFileSync(path, "utf8")
      .replaceAll('.ts"', '.js"'),
  );
}
for (const file of ["LICENSE"]) cpSync(file, root + "/" + file);
writeFileSync(
  root + "/package.json",
  JSON.stringify(
    {
      name: "@oddfolk/avatars",
      version: "1.0.0",
      license: "MIT",
      type: "module",
      main: "./generate.js",
      types: "./generate.d.ts",
      sideEffects: false,
    },
    null,
    2,
  ),
);
writeFileSync(
  root + "/README.md",
  `# Inkfolk

Generate SVG avatars offline in a browser or Node.js with no runtime dependencies.

\`\`\`js
import { createAvatar, styles } from "@oddfolk/avatars";
const svg = createAvatar({style:"folk",seed:"Nora",traits:{hair:"waves"}});
\`\`\`

Inspect \`styles\` for allowed options. Use a stable seed per user.
MIT licensed. Keep LICENSE with redistributions.
`,
);
execFileSync(
  "npm",
  [
    "pack",
    "--cache",
    resolve("dist/npm-cache"),
    "--loglevel=error",
    "--ignore-scripts",
    "--pack-destination",
    resolve("public"),
  ],
  { cwd: root, stdio: "inherit" },
);
