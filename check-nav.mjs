import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(12000);
const zoom = page.locator('.browser-fullscreen');
if (await zoom.isVisible().catch(() => false)) await zoom.click();
await page.waitForTimeout(2400);
const nav = page.locator('.monitor-overlay .nav-shell');
const overlay = page.locator('.monitor-overlay');
const result = {
  navVisible: await nav.isVisible().catch(() => false),
  navRect: await nav.evaluate(el => el.getBoundingClientRect().toJSON()).catch(() => null),
  overlayRect: await overlay.evaluate(el => el.getBoundingClientRect().toJSON()).catch(() => null),
  navCount: await nav.locator('button').count(),
  viewport: await page.evaluate(() => ({ width: innerWidth, height: innerHeight, fullscreen: Boolean(document.fullscreenElement) })),
  particleCount: await page.locator('.hero-particle-field i').count(),
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-nav-fixed.png' });
await browser.close();
