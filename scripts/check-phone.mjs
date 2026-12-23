// Drives the installed app on a virtual Android phone, including the native mic service.
import { _android } from "playwright";
import { execSync } from "node:child_process";

const pkg = process.env.APP_ID;
const adb = (cmd) => execSync(`adb ${cmd}`).toString();
for (const p of ["RECORD_AUDIO", "POST_NOTIFICATIONS", "BLUETOOTH_CONNECT"]) adb(`shell pm grant ${pkg} android.permission.${p}`);
adb("logcat -c");
adb(`shell monkey -p ${pkg} -c android.intent.category.LAUNCHER 1`);

const [device] = await _android.devices();
const page = await (await device.webView({ pkg }, { timeout: 60000 })).page();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.getByRole("link", { name: /Start SideKick/ }).click();
await page.getByRole("link", { name: /Test earphone mic/ }).click();
await page.getByRole("button", { name: "Start" }).click();
await page.getByText(/Diagnostic/).waitFor({ timeout: 30000 });
await page.waitForTimeout(15000);
console.log(await page.locator("main").innerText());
await device.screenshot({ path: "phone-check.png" });
await device.close();

const crash = adb("logcat -d -b crash").includes(pkg);
if (crash) console.log(adb("logcat -d -b crash"));
if (crash || errors.length) {
  console.log("FAILED", errors.join("; "));
  process.exit(1);
}
console.log("Virtual phone check passed");
