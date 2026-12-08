import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', error => errors.push(error.message));
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(12000);
const result = {
  overlayBefore: await page.locator('.monitor-overlay').count(),
  exitVisible: await page.locator('.exit-experience').isVisible().catch(() => false),
  frameVisible: await page.locator('.monitor-frame').count(),
  errors,
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-power.png' });
await browser.close();
