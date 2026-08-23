import { chromium } from "playwright";
import { mkdirSync } from "fs";
mkdirSync("/workspace/screenshots", { recursive: true });

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const errors = [];

async function run(name, viewport) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (e) => errors.push(`${name} page: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`${name} console: ${m.text()}`);
  });
  await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `/workspace/screenshots/${name}-home.png` });
  await page.getByRole("button", { name: /new sketch/i }).first().click();
  await page.waitForURL(/studio/, { timeout: 15000 });
  await page.waitForTimeout(1500);
  const canvas = page.locator("canvas").first();
  await canvas.waitFor({ timeout: 15000 });
  const box = await canvas.boundingBox();
  if (!box) throw new Error("no canvas box");
  const x = box.x + box.width * 0.4;
  const y = box.y + box.height * 0.45;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 0; i < 24; i++) {
    await page.mouse.move(x + i * 10, y + Math.sin(i / 3) * 36, { steps: 2 });
  }
  await page.mouse.up();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `/workspace/screenshots/${name}-studio.png` });
  const fab = page.getByTitle("Quick menu");
  if (await fab.count()) {
    await fab.click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `/workspace/screenshots/${name}-radial.png` });
    await page.keyboard.press("Escape");
  }
  await page.close();
}

await run("desk", { width: 1280, height: 800 });
await run("mob", { width: 390, height: 844 });
await browser.close();
console.log(JSON.stringify({ errors }, null, 2));
if (errors.length) process.exit(1);
