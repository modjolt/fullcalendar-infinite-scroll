// Makes npm packages and the one-file calendar from FullCalendar's built dist folders.
//   node pack.mjs <fullcalendar folder> <output folder>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [app, out] = process.argv.slice(2).map((p) => path.resolve(p));
fs.mkdirSync(out, { recursive: true });
for (const [dir, file] of [["vanilla", "fullcalendar"], ["react", "fullcalendar-react"], ["vue3", "fullcalendar-vue3"]]) {
  const tmp = fs.mkdtempSync(path.join(out, ".pack-"));
  fs.cpSync(path.join(app, "packages", dir, "dist"), tmp, {
    recursive: true,
    filter: (f) => !/(^|\/)(\.tsout|tsconfig\.tsbuildinfo|bin)$/.test(path.relative(path.join(app, "packages", dir, "dist"), f).replaceAll("\\", "/")),
  });
  const pkg = JSON.parse(fs.readFileSync(path.join(tmp, "package.json"), "utf8"));
  for (const k of ["dependencies", "peerDependencies"])
    for (const [n, v] of Object.entries(pkg[k] || {})) pkg[k][n] = v.replace(/^workspace:/, "");
  delete pkg.bin; // the tool that copies a theme; it cannot be built from the public source
  delete pkg.devDependencies;
  delete pkg.scripts;
  pkg.version += "+modjolt.1";
  pkg.description = `${pkg.description || pkg.title}. With endless month scrolling, a ModJolt mod: https://github.com/modjolt/fullcalendar-infinite-scroll`;
  fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
  const name = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", out], { cwd: tmp, encoding: "utf8", shell: process.platform === "win32" }));
  const made = (Array.isArray(name) ? name[0] : Object.values(name)[0]).filename;
  fs.renameSync(path.join(out, path.basename(made)), path.join(out, file + ".tgz"));
  fs.rmSync(tmp, { recursive: true });
}

// one page to try it: everything inside, no server needed
const van = path.join(app, "packages/vanilla/dist");
const read = (f) => fs.readFileSync(path.join(van, f), "utf8");
const css = ["skeleton.css", "themes/classic/theme.css", "themes/classic/palette.css"].map(read).join("\n");
const js = ["all/global.js", "themes/classic/global.js"].map(read).join("\n").replaceAll("</script", "<\\/script");
fs.writeFileSync(path.join(out, "calendar.html"), fs.readFileSync(new URL("demo.html", import.meta.url), "utf8")
  .replace("/*CSS*/", () => css).replace("/*JS*/", () => js));
