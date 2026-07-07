import pw from "playwright";
const b = await pw.chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
const p = await ctx.newPage();
const msgs = [];
p.on("console", (m) => {
  if (m.type() === "error") msgs.push("CONSOLE.ERROR: " + m.text().slice(0, 600));
});
p.on("pageerror", (e) => msgs.push("PAGEERROR: " + String(e.stack || e).slice(0, 900)));
await p.goto("http://localhost:3000/shop", { waitUntil: "networkidle", timeout: 45000 });
await p.waitForTimeout(1200);
console.log(msgs.length ? msgs.join("\n\n") : "no errors");
await b.close();
