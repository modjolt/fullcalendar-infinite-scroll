// Scrolls the packed calendars with the mouse wheel in Chromium, Firefox and WebKit (Safari's engine), and looks at
// every frame: no row may jump, and the title has to follow.
//   node browsers.mjs <folder with calendar.html, react.html + react/, vue.html + vue/> [engine...]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import * as pw from "playwright";

const [root, ...only] = process.argv.slice(2);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = http.createServer((q, r) => fs.readFile(path.join(root, path.normalize(q.url)), (e, b) => {
  r.writeHead(e ? 404 : 200, { "content-type": types[path.extname(q.url)] || "text/plain" });
  r.end(b);
})).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
let bad = 0;
for (const engine of only.length ? only : ["chromium", "firefox", "webkit"]) {
  const browser = await pw[engine].launch();
  for (const name of ["calendar", "react", "vue"]) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 760 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/${name}.html`);
    await page.waitForFunction(() => document.querySelector("[role=row] [data-date]") && window.cal);
    await page.waitForTimeout(500);
    const start = await page.evaluate(() => {
      cal.gotoDate("2026-12-01");
      const rows = () => [...document.querySelectorAll("[role=row]")].filter((r) => r.querySelector("[data-date]"));
      window.frames_ = [];
      setTimeout(function tick() {
        const all = rows(), top = all[0].parentElement.parentElement.getBoundingClientRect().top;
        frames_.push(Object.fromEntries(all.map((r) => [r.querySelector("[data-date]").dataset.date, r.getBoundingClientRect().top - top])));
        requestAnimationFrame(tick);
      }, 300);
      return cal.view.title;
    });
    await page.waitForTimeout(600);
    await page.mouse.move(500, 450);
    const said = [start];
    for (const d of [90, -90]) {
      for (let i = 0; i < 70; i++) {
        await page.mouse.wheel(0, d);
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(1200);
      const r = await page.evaluate((sign) => {
        let wrong = 0, total = 0;
        for (let i = 1; i < frames_.length; i++) {
          const key = Object.keys(frames_[i]).find((k) => k in frames_[i - 1]);
          if (!key) { wrong++; continue; }
          const moved = frames_[i - 1][key] - frames_[i][key];
          total += moved;
          if (moved * sign < -1) wrong++;
        }
        const n = frames_.length;
        frames_.splice(0, n - 1);
        return { wrong, total: Math.round(total), n, title: cal.view.title };
      }, Math.sign(d));
      said.push(r.title);
      if (r.wrong || Math.abs(r.total) < 3000) { bad++; console.log("  wrong:", JSON.stringify(r)); }
    }
    if (said[0] !== "December 2026" || said[2] !== "December 2026" || !said[1].includes("2027") || errors.length) { bad++; console.log("  wrong:", said, errors); }
    console.log(`${engine} ${browser.version()} ${name}: ${said.join(" -> ")}`);
    await page.close();
  }
  await browser.close();
}
server.close();
process.exit(bad ? 1 : 0);
