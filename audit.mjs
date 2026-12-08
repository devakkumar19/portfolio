import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
page.on('console', message => logs.push(`console:${message.type()}:${message.text()}`));
page.on('pageerror', error => logs.push(`pageerror:${error.message}`));
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle', timeout: 30000 });
await page.screenshot({ path: 'audit-initial.png' });
await page.waitForTimeout(10000);
await page.screenshot({ path: 'audit-after-loading.png' });
const audit = {
  title: await page.title(),
  url: page.url(),
  loader: await page.locator('.particle-loader').count(),
  monitor: await page.locator('.monitor-frame').count(),
  overlay: await page.locator('.monitor-overlay').count(),
  overlayStyle: await page.locator('.monitor-overlay').count() ? await page.locator('.monitor-overlay').evaluate(el => ({ rect: el.getBoundingClientRect().toJSON(), transform: getComputedStyle(el).transform })) : null,
  bodyOverflow: await page.locator('body').evaluate(el => getComputedStyle(el).overflow),
  logs,
};
console.log(JSON.stringify(audit, null, 2));
await browser.close();
