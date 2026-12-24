// Opens every screen of the web build in a real browser and fails on any crash.
import { chromium } from "playwright";

const base = "http://localhost:4173";
const browser = await chromium.launch();
let failed = false;
for (const path of ["/", "/live", "/practice", "/mictest"]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + path);
  await page.locator("h1").first().waitFor({ timeout: 10000 }).catch((e) => errors.push(e.message));
  console.log(path, errors.length ? "FAILED " + errors.join("; ") : "ok");
  if (path === "/live") {
    // Pictures of the new design, with and without a saved key.
    await page.screenshot({ path: "screen-setup.png", fullPage: true });
    await page.evaluate(() => localStorage.setItem("sk_key", "pretend"));
    await page.reload();
    await page.locator("h1").first().waitFor();
    await page.screenshot({ path: "screen-home.png", fullPage: true });
  }
  if (path === "/") {
    // Scroll through first, so sections that fade in are visible in the picture.
    await page.setViewportSize({ width: 412, height: 870 });
    for (let y = 0; y < 6000; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(150); }
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(500);
    await page.screenshot({ path: "screen-front.png", fullPage: true });
  }
  if (path === "/mictest") {
    await page.setViewportSize({ width: 412, height: 870 });
    await page.screenshot({ path: "screen-mictest.png", fullPage: true });
  }
  failed ||= errors.length > 0;
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
