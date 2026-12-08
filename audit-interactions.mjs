import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(9000);
const exitVisible = await page.locator('.exit-experience').isVisible().catch(() => false);
if (exitVisible) await page.locator('.exit-experience').click();
await page.waitForTimeout(2200);
const restart = {
  exitVisible,
  loaderAfterExit: await page.locator('.particle-loader').count(),
  frameAfterExit: await page.locator('.monitor-frame').count(),
};
console.log(JSON.stringify(restart, null, 2));
await page.screenshot({ path: 'audit-restart.png' });
await browser.close();
