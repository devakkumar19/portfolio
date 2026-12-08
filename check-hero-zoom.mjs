import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(12000);
await page.locator('.browser-fullscreen').click();
await page.waitForTimeout(2400);
const result = {
  heroVisible: await page.locator('.monitor-overlay .hero').isVisible().catch(() => false),
  nameText: await page.locator('.monitor-overlay .hero h1').innerText().catch(() => null),
  navVisible: await page.locator('.monitor-overlay .nav-shell').isVisible().catch(() => false),
  scrollTop: await page.locator('.monitor-overlay main').evaluate(el => el.scrollTop).catch(() => null),
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-hero-zoom-fixed.png' });
await browser.close();
