import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(12000);
const overlay = page.locator('.monitor-overlay');
const visible = await overlay.count();
if (visible) {
  const box = await overlay.boundingBox();
  if (box) await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
}
await page.waitForTimeout(300);
const result = {
  overlay: visible,
  cursorLight: await page.locator('.cursor-light').count(),
  opacity: await page.locator('.cursor-light').evaluate(el => getComputedStyle(el).opacity).catch(() => null),
  position: await page.locator('.cursor-light').evaluate(el => ({ left: getComputedStyle(el).left, top: getComputedStyle(el).top })).catch(() => null),
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-cursor-light.png' });
await browser.close();
