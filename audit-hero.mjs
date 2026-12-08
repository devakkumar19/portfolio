import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', error => errors.push(error.message));
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(12000);
const overlay = page.locator('.monitor-overlay.is-monitor-mapped');
const result = {
  loader: await page.locator('.particle-loader').count(),
  overlay: await overlay.count(),
  heroVisible: await page.locator('.monitor-overlay .hero').isVisible().catch(() => false),
  heroTitle: await page.locator('.monitor-overlay .hero h1').textContent().catch(() => null),
  mainScrollTop: await page.locator('.monitor-overlay main').evaluate(el => el.scrollTop).catch(() => null),
  canvasCount: await page.locator('.monitor-frame canvas').count(),
  nestedCanvasCount: await page.locator('.monitor-overlay canvas').count(),
  errors,
};
console.log(JSON.stringify(result, null, 2));
await page.screenshot({ path: 'audit-hero-fixed.png' });
await browser.close();
