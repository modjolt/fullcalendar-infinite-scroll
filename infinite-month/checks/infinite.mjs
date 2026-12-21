// Drives the built calendar in headless Chrome.
//
//   node infinite.mjs stock     the ordinary month view is as it was                         (guard)
//   node infinite.mjs scroll    years of scrolling in both directions, and nothing jumps     (proof)
//   node infinite.mjs momentum  scrolling with the wheel is never interfered with             (proof)
//   node infinite.mjs title     the title and the buttons follow the month                   (proof)
//   node infinite.mjs drag      an event goes from December to January by dragging           (proof)
//   node infinite.mjs limits    validRange ends the scrolling; the print version has only the month   (proof)
//   node infinite.mjs narrow    on a phone-width screen each month's label stays inside its day cell  (proof)
//
// Needs FullCalendar built into $APEX_BUILD/fc (the build command does that) and Google
// Chrome or Chromium (set CHROME to its path if it is somewhere unusual).
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const mode = process.argv[2];
if (!["stock", "scroll", "momentum", "title", "drag", "limits", "narrow"].includes(mode)) {
  console.error("usage: node infinite.mjs stock|scroll|momentum|title|drag|limits|narrow");
  process.exit(2);
}
const ROOT = path.join(process.env.APEX_BUILD || "", "fc");
if (!fs.existsSync(path.join(ROOT, "global.js"))) {
  console.error(`no built calendar at ${ROOT} (run the build first)`);
  process.exit(2);
}

const findChrome = () => {
  const candidates = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found) {
    console.error("no Chrome/Chromium found; set CHROME");
    process.exit(2);
  }
  return found;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (msg) => {
  console.error(`FAIL: ${msg}`);
  cleanup();
  process.exit(1);
};

// ---- the page ---------------------------------------------------------------------------
const PAGE = `<!doctype html><meta charset="utf-8"><title>calendar</title>
<link rel="stylesheet" href="/skeleton.css"><link rel="stylesheet" href="/classic/theme.css"><link rel="stylesheet" href="/classic/palette.css">
<script src="/global.js"></script><script src="/classic/global.js"></script>
<body style="margin:20px;font:14px sans-serif"><div id="c"></div>`;
const TYPES = { ".js": "text/javascript", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname;
  const file = path.join(ROOT, path.normalize(p));
  if (p === "/") {
    res.writeHead(200, { "content-type": "text/html" });
    return res.end(PAGE);
  }
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const appUrl = `http://127.0.0.1:${server.address().port}/`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "calendar-chrome-"));
const chrome = spawn(
  findChrome(),
  [
    // --no-sandbox: the check already runs inside the operating-system sandbox, and Chrome
    // cannot start its own sandbox nested inside that one
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter",
    "--disable-breakpad", "--no-first-run", "--no-default-browser-check",
    "--disable-extensions", "--disable-background-networking", "--disable-sync",
    "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1000,800",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
setTimeout(() => fail("timed out"), 240_000);
chrome.on("exit", (code, sig) => {
  if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`);
});
let done = false;

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`no answer from Chrome to ${method}`));
    }, 20_000);
    pending.set(id, {
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 60_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(250);
  }
  fail(`waited ${ms / 1000}s for ${what}`);
};

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 800, deviceScaleFactor: 1, mobile: false });

const show = async (options = {}) => {
  await send("Page.navigate", { url: appUrl });
  await waitFor(`!!window.FullCalendar && !!document.getElementById("c")`, "the calendar's code");
  await evaluate(`(() => {
    window.fetches = []; window.drops = [];
    window.cal = new FullCalendar.Calendar(document.getElementById("c"), {
      initialView: "dayGridInfinite", initialDate: "2026-12-17", now: "2026-12-17", timeZone: "UTC", height: 700, editable: true,
      headerToolbar: { left: "prev,next today", center: "title", right: "" },
      events: (info, done) => { fetches.push(info.startStr); done([
        { title: "Release", start: "2026-12-22" }, { title: "Trip", start: "2027-01-12", end: "2027-01-17" },
        { title: "Lunch", start: "2027-01-12T12:00:00" }, { title: "Call", start: "2027-01-12T15:00:00" }]); },
      eventDrop: (info) => drops.push(info.oldEvent.startStr + " -> " + info.event.startStr),
      ...${JSON.stringify(options)} });
    cal.render();
    window.rows = () => [...document.querySelectorAll("#c [role=row]")].filter((r) => r.querySelector("[data-date]"));
    window.scroller = () => rows()[0].parentElement.parentElement;
    window.tops = () => { const top = scroller().getBoundingClientRect().top;
      return Object.fromEntries([...document.querySelectorAll("#c [role=row] [data-date]")].map((c) => [c.dataset.date, c.getBoundingClientRect().top - top])); };
    window.settle = () => new Promise((r) => setTimeout(r, 60));
    window.scrollBy_ = async (n) => { scroller().scrollTop += n; await settle(); };
  })()`);
  await sleep(400);
};
const title = () => evaluate("cal.view.title");
const expect = async (what, got, wanted) => {
  if (JSON.stringify(got) !== JSON.stringify(wanted)) fail(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(wanted)}`);
};
const atTop = async (what, wantedTitle, date) => {
  await sleep(250);
  await expect(what, await title(), wantedTitle);
  const top = await evaluate(`tops()["${date}"]`);
  if (!(Math.abs(top) < 2)) fail(`${what}: ${date} is ${top}px from the top, expected at the top`);
};

if (mode === "stock") {
  await show({ initialView: "dayGridMonth" });
  await expect("rows of dayGridMonth", await evaluate("rows().length"), 6);
  await expect("title", await title(), "December 2026");
  await expect("scrolls", await evaluate("scroller().scrollHeight > scroller().clientHeight + 1"), false);
  await expect("events fetched from", await evaluate("fetches"), ["2026-11-29T00:00:00Z"]);
  await evaluate("cal.next()");
  await sleep(200);
  await expect("after next", await title(), "January 2027");
  await expect("rows of January", await evaluate("rows().length"), 6);
}

if (mode === "scroll") {
  for (const [direction, year] of [[1, "2029"], [-1, "2024"]]) {
    await show();
    const problem = await evaluate(`(async () => {
      let last = cal.view.currentStart.valueOf(), steps = 0;
      while (!cal.view.title.includes("${year}")) {
        if (++steps > 600) return "never got to ${year}, only to " + cal.view.title;
        const before = tops();
        await scrollBy_(${direction * 333});
        const after = tops();
        const shared = Object.keys(after).filter((d) => d in before);
        if (!shared.length) return "all the rows were replaced at " + cal.view.title;
        const off = shared.find((d) => Math.abs(before[d] - after[d] - ${direction * 333}) > 2);
        if (off) return off + " jumped by " + (before[off] - after[off] - ${direction * 333}) + "px";
        if (rows().length > 60) return rows().length + " rows rendered";
        const now = cal.view.currentStart.valueOf();
        if ((now - last) * ${direction} < 0) return "the month went back to " + cal.view.title;
        last = now;
      }
    })()`);
    if (problem) fail(problem);
  }
}

if (mode === "momentum") {
  await show();
  await evaluate(`(() => {
    window.sets = 0;
    const d = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop");
    Object.defineProperty(Element.prototype, "scrollTop", { ...d, set(v) { sets++; d.set.call(this, v); } });
  })()`);
  for (const [deltaY, wanted] of [[100, "2027"], [-100, "2026"]]) {
    for (let i = 0; i < 60; i++) {
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 400, y: 400, deltaX: 0, deltaY });
      await sleep(16);
    }
    await sleep(500);
    const at = await title();
    if (!at.includes(wanted)) fail(`the wheel went to ${at}, expected ${wanted}`);
  }
  await expect("times the scroll position was set by the calendar", await evaluate("sets"), 0);
}

if (mode === "title") {
  await show();
  await atTop("at the start", "December 2026", "2026-12-01");
  await evaluate("scrollBy_(100)");
  await evaluate("cal.next()");
  await atTop("next", "January 2027", "2027-01-01");
  await evaluate(`cal.gotoDate("2031-05-20")`);
  await atTop("gotoDate", "May 2031", "2031-05-01");
  await evaluate("cal.today()");
  await atTop("today", "December 2026", "2026-12-01");
  await evaluate("scrollBy_(600)");
  await expect("after scrolling", await title(), "January 2027");
}

if (mode === "drag") {
  await show();
  await evaluate("scrollBy_(330)");
  const at = (expr) => evaluate(`(() => { const r = (${expr}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  const from = await at(`[...document.querySelectorAll("#c *")].find((e) => !e.children.length && e.textContent === "Release")`);
  const to = await at(`document.querySelector('#c [role=row] [data-date="2027-01-06"]')`);
  const move = (type, [x, y], buttons) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });
  await move("mousePressed", from, 1);
  for (let i = 1; i <= 10; i++) {
    await move("mouseMoved", [from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10], 1);
    await sleep(20);
  }
  await move("mouseReleased", to, 0);
  await sleep(300);
  await expect("dropped", await evaluate("drops"), ["2026-12-22 -> 2027-01-06"]);
}

if (mode === "limits") {
  await show({ validRange: { start: "2026-11-10", end: "2027-02-10" } });
  await evaluate("scrollBy_(99999)");
  await expect("last month", await title(), "February 2027");
  await evaluate("scrollBy_(-99999)");
  await expect("first month", await title(), "November 2026");
  await show({ height: "auto" });
  await expect("rows with an automatic height", await evaluate("rows().length"), 6);
  await show();
  await evaluate(`cal.trigger("_beforeprint")`); // what FullCalendar's print support does
  await expect("rows on paper", await evaluate("rows().length"), 5);
  await evaluate(`cal.trigger("_afterprint")`);
  await atTop("after printing", "December 2026", "2026-12-01");
}

if (mode === "narrow") {
  // the text of each month label (the 1st of a month), measured as drawn, against its day cell
  const labels = () => evaluate(`[...document.querySelectorAll('#c [role=row] [data-date$="-01"]')].map((cell) => {
    const w = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    let t; while ((t = w.nextNode()) && (!/[A-Za-z]/.test(t.textContent) || t.parentElement.getBoundingClientRect().width <= 1)) {} // skips the screen-reader-only date
    if (!t) return { date: cell.dataset.date, text: null };
    const r = document.createRange(); r.selectNodeContents(t);
    const tr = r.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    return { date: cell.dataset.date, text: t.textContent, spill: Math.round(Math.max(tr.right - cr.right, cr.left - tr.left)) };
  })`);
  for (const width of [375, 320]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 740, deviceScaleFactor: 1, mobile: false });
    await show({ initialDate: "2026-09-10", now: "2026-09-10" }); // September is the longest month name
    const narrow = await labels();
    if (!narrow.length) fail("no month labels found");
    const bad = narrow.filter((l) => l.text === null || l.spill > 0);
    if (bad.length) fail(`labels outside their day cell at ${width}px: ${JSON.stringify(bad)}`);
  }
  await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 800, deviceScaleFactor: 1, mobile: false });
  await show({ initialDate: "2026-09-10", now: "2026-09-10" });
  const wide = await labels();
  if (!wide.some((l) => /^(September|October) 1$/.test(l.text))) fail(`wide screen should keep the full month name: ${JSON.stringify(wide)}`);
  if (wide.some((l) => l.spill > 0)) fail(`labels outside their day cell at 1000px: ${JSON.stringify(wide)}`);
}

console.log("ok");
cleanup();
process.exit(0);
