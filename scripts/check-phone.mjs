// Drives the installed test app on a virtual Android phone, with a pretend AI server.
import { _android } from "playwright";
import { execSync } from "node:child_process";
import { createServer } from "node:http";

const pkg = process.env.APP_ID;
const adb = (cmd) => execSync(`adb ${cmd}`).toString();
const check = (ok, what) => { if (!ok) throw new Error(what); console.log("ok:", what); };

const requests = [];
const server = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => { body += c; });
  req.on("end", () => {
    requests.push({ url: req.url, key: req.headers["x-goog-api-key"], body });
    const answer = JSON.stringify({ heard: "", reply: "So what brings you here today?", lang: "en" });
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: answer }] } }] }));
  });
});
server.listen(8788);

for (const p of ["RECORD_AUDIO", "POST_NOTIFICATIONS", "BLUETOOTH_CONNECT"]) adb(`shell pm grant ${pkg} android.permission.${p}`);
adb("logcat -c");
adb(`shell monkey -p ${pkg} -c android.intent.category.LAUNCHER 1`);

const [device] = await _android.devices();
const page = await (await device.webView({ pkg }, { timeout: 60000 })).page();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const native = (method, args) => page.evaluate(([m, a]) => window.Capacitor.Plugins.SideKick[m](a), [method, args]);
const until = async (what, test) => {
  for (let i = 0; i < 60; i++) {
    const s = await native("status");
    if (test(s)) return console.log("ok:", what);
    await new Promise((r) => setTimeout(r, 500));
  }
  console.log(await native("status"));
  throw new Error("timed out: " + what);
};

try {
  await page.getByRole("link", { name: /Start SideKick/ }).click();
  await page.locator("input[type=password]").fill("pretend-key");

  // Without earbuds the real app flow must say so.
  await page.getByRole("button", { name: "Meeting someone" }).click();
  await page.getByRole("alert").getByText(/No earbuds/).waitFor({ timeout: 30000 });
  console.log("ok: reports missing earbuds");

  // Whole live flow, using the emulator's mic and the pretend AI, with the screen off.
  await native("start", { mode: "live", source: "call", apiKey: "pretend-key", model: "m", system: "test",
    anyMic: true, baseUrl: "http://10.0.2.2:8788" });
  await until("service is listening", (s) => s.phase === "listening");
  adb("shell input keyevent KEYCODE_SLEEP");
  await new Promise((r) => setTimeout(r, 5000));
  await native("stuck");
  await until("reply arrives with the screen off", (s) => s.turns.includes("what brings you here"));
  await until("reply was spoken, listening again", (s) => s.phase === "listening" && s.diag.includes("said: So what"));
  check(requests[0]?.key === "pretend-key" && requests[0].url.endsWith("/models/m:generateContent"), "request reached the AI server correctly");
  adb("shell input keyevent KEYCODE_WAKEUP");
  adb("shell wm dismiss-keyguard");
  await new Promise((r) => setTimeout(r, 2000));
  await page.getByRole("button", { name: "Stop" }).waitFor();
  await page.screenshot({ path: "screen-live.png" });
  await native("stop");
  await until("service stops", (s) => !s.running);

  // Mic test still records.
  await native("start", { mode: "test", source: "mic", anyMic: true });
  await until("test recording runs", (s) => s.seconds >= 2);
  await native("stop");
  check((await native("recording")).data.length > 1000, "test recording can be loaded");

  await page.getByText("Last conversation").waitFor({ state: "hidden", timeout: 5000 }).catch(() => {});
  await device.screenshot({ path: "phone-check.png" });
  check(errors.length === 0, "no page errors " + errors.join("; "));
  check(!adb("logcat -d -b crash").includes(pkg), "no crash");
  console.log("Virtual phone check passed");
} catch (e) {
  console.log("FAILED:", e.message);
  console.log(adb("logcat -d -b crash"));
  process.exitCode = 1;
}
await device.close();
server.close();
