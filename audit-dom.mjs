import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(12000);
const result = {
  overlayCount: await page.locator('.monitor-overlay').count(),
  overlayHtml: await page.locator('.monitor-overlay').count() ? (await page.locator('.monitor-overlay').innerHTML()).slice(0, 800) : null,
  overlayRect: await page.locator('.monitor-overlay').count() ? await page.locator('.monitor-overlay').evaluate(el => el.getBoundingClientRect().toJSON()) : null,
  navCount: await page.locator('.monitor-overlay .nav-shell').count(),
  mainCount: await page.locator('.monitor-overlay main').count(),
  heroCount: await page.locator('.monitor-overlay .hero').count(),
  footerCount: await page.locator('.monitor-overlay footer').count(),
};
console.log(JSON.stringify(result, null, 2));
await browser.close();
