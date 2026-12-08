import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', error => errors.push(error.message));
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(12000);
const result = {
  loader: await page.locator('.particle-loader').count(),
  frame: await page.locator('.monitor-frame').count(),
  overlay: await page.locator('.monitor-overlay').count(),
  overlayMapped: await page.locator('.monitor-overlay.is-monitor-mapped').count(),
  bodyOverflow: await page.locator('body').evaluate(el => getComputedStyle(el).overflow),
  overlayRect: await page.locator('.monitor-overlay').count() ? await page.locator('.monitor-overlay').evaluate(el => el.getBoundingClientRect().toJSON()) : null,
  errors,
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-fixed.png' });
await browser.close();
