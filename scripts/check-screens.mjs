// Opens every screen of the web build in a real browser and fails on any crash.
import { chromium } from "playwright";

const base = "http://localhost:4173";
const browser = await chromium.launch();
let failed = false;
for (const path of ["/", "/live", "/practice", "/mictest"]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + path);
  await page.locator("h1").first().waitFor({ timeout: 10000 }).catch((e) => errors.push(e.message));
  console.log(path, errors.length ? "FAILED " + errors.join("; ") : "ok");
  failed ||= errors.length > 0;
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
