import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(25000);
const result = {
  loader: await page.locator('.particle-loader').count(),
  monitor: await page.locator('.monitor-frame').count(),
  overlay: await page.locator('.monitor-overlay').count(),
  bodyOverflow: await page.locator('body').evaluate(el => getComputedStyle(el).overflow),
  monitorProgress: await page.locator('.monitor-loading i').count() ? await page.locator('.monitor-loading i').evaluate(el => getComputedStyle(el).width) : null,
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-25sec.png' });
await browser.close();
