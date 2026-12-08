/**
 * Captures real screenshots of a live demo for the portfolio (case-study banner, card thumbnail, gallery).
 *
 *   node scripts/capture-demo-screenshots.mjs <slug> <baseUrl> [innerPath] [homePath]
 *   node scripts/capture-demo-screenshots.mjs brew-and-bubble https://cafe1.vorakai.com /en/menu
 *   COOKIES="ad_lang=en" node scripts/capture-demo-screenshots.mjs auradili https://shop1.vorakai.com /product/camel-handbag /
 *
 * Writes public/projects/<slug>/{desktop,inner,mobile}.webp:
 *   desktop  1600×1000  (16:10, first screen of the home page)
 *   inner    1600×1000  (an inner page, default /en/menu)
 *   mobile    780×1688  (390×844 @2x, first screen of the home page)
 *
 * Env: WAIT_MS (extra wait after load, default 6000) and COOKIES ("name=value;name2=value2", set before the first page).
 * The home page is captured at `/en`, so sites without a locale prefix need `/en` to resolve (or pass COOKIES instead).
 *
 * Needs Microsoft Edge or Google Chrome and `sharp` (already a dependency). The browser is driven over the
 * DevTools protocol (no extra packages) so the page can finish its entrance animations before the shot.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [slug, baseUrl, innerPath = "/en/menu", homePath = "/en"] = process.argv.slice(2);
if (!slug || !baseUrl) {
  console.error("Usage: node scripts/capture-demo-screenshots.mjs <slug> <baseUrl> [innerPath]");
  process.exit(1);
}

const BROWSERS = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const browserPath = BROWSERS.find((p) => existsSync(p));
if (!browserPath) {
  console.error("No Edge/Chrome found. Install one or add its path to BROWSERS in this script.");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Time to wait after `load` for fonts, images and entrance animations. Raise it for sites with a preloader (WAIT_MS=12000). */
const WAIT_MS = Number(process.env.WAIT_MS ?? 6000);
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "projects", slug);
mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "demo-shots-"));
const base = baseUrl.replace(/\/$/, "");

/** Minimal DevTools-protocol client. */
async function connect(port) {
  let targets;
  for (let i = 0; i < 60; i++) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      if (targets.some((t) => t.type === "page")) break;
    } catch {
      /* browser still starting */
    }
    await sleep(250);
  }
  const page = targets?.find((t) => t.type === "page");
  if (!page) throw new Error("Could not reach the browser's DevTools endpoint");

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error("DevTools websocket error"));
  });
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) {
      for (const fn of listeners.get(msg.method) ?? []) fn(msg.params);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const myId = ++id;
      pending.set(myId, { resolve, reject });
      ws.send(JSON.stringify({ id: myId, method, params }));
    });
  const once = (method, timeoutMs) =>
    new Promise((resolve) => {
      const timer = setTimeout(resolve, timeoutMs);
      const fn = () => {
        clearTimeout(timer);
        listeners.set(method, (listeners.get(method) ?? []).filter((f) => f !== fn));
        resolve();
      };
      listeners.set(method, [...(listeners.get(method) ?? []), fn]);
    });
  return { send, once, close: () => ws.close() };
}

async function capture(client, { url, width, height, scale, mobile }) {
  await client.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile });
  const loaded = client.once("Page.loadEventFired", 45_000);
  await client.send("Page.navigate", { url });
  await loaded;
  // Fonts, hero images and entrance animations (framer-motion etc.) need a moment after `load`.
  await client.send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => true)", awaitPromise: true });
  await sleep(WAIT_MS);
  const { data } = await client.send("Page.captureScreenshot", { format: "png" });
  return Buffer.from(data, "base64");
}

const port = 9300 + Math.floor(Math.random() * 500);
const browser = spawn(
  browserPath,
  ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--user-data-dir=${join(work, "profile")}`, `--remote-debugging-port=${port}`, "about:blank"],
  { stdio: "ignore" },
);

try {
  const client = await connect(port);
  await client.send("Page.enable");
  await client.send("Runtime.enable");

  // Optional cookies, e.g. COOKIES="ad_lang=en" to capture a site that stores its language in a cookie.
  const cookieSpec = process.env.COOKIES ?? "";
  if (cookieSpec) {
    await client.send("Network.enable");
    for (const pair of cookieSpec.split(";")) {
      const [name, ...rest] = pair.trim().split("=");
      // `secure` is required for cookies with a __Secure-/__Host- prefix (e.g. Auth.js session cookies on https sites).
      if (name) await client.send("Network.setCookie", { name, value: rest.join("="), url: base, secure: base.startsWith("https:") });
    }
  }

  const jobs = [
    { name: "desktop", url: `${base}${homePath}`, width: 1600, height: 1000, scale: 1, mobile: false, size: [1600, 1000] },
    { name: "inner", url: `${base}${innerPath}`, width: 1600, height: 1000, scale: 1, mobile: false, size: [1600, 1000] },
    { name: "mobile", url: `${base}${homePath}`, width: 390, height: 844, scale: 2, mobile: true, size: [780, 1688] },
  ];
  for (const job of jobs) {
    const png = await capture(client, job);
    const target = join(outDir, `${job.name}.webp`);
    await sharp(png).resize(job.size[0], job.size[1], { fit: "cover", position: "top" }).webp({ quality: 82 }).toFile(target);
    const meta = await sharp(target).metadata();
    console.log(`  • ${job.name}.webp  ${meta.width}×${meta.height}  ← ${job.url}`);
  }
  client.close();
  console.log(`✔ Screenshots written to public/projects/${slug}/`);
} finally {
  browser.kill();
  await sleep(500);
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
