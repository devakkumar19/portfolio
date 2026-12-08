import { chromium } from 'playwright';
const browser = await chromium.launch({ headless:true });
const page = await browser.newPage({viewport:{width:1440,height:900}});
await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
await page.waitForTimeout(12000);
const zoom=page.locator('.browser-fullscreen');
await zoom.click(); await page.waitForTimeout(2400);
const about=page.locator('.monitor-overlay #about');
const work=page.locator('.monitor-overlay #work');
const main=page.locator('.monitor-overlay main');
console.log('counts',await about.count(),await work.count());
await page.getByRole('button',{name:'About',exact:true}).click();
await page.waitForTimeout(1000);
const state = await main.evaluate((el) => {
  const about = document.querySelector('.monitor-overlay #about');
  return {
    scrollTop: el.scrollTop,
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    aboutOffset: about?.getBoundingClientRect().toJSON(),
    aboutOffsetTop: about?.offsetTop,
  };
});
console.log(JSON.stringify(state, null, 2));
await page.screenshot({path:'audit-about-zoom.png'});
await browser.close();
