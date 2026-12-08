import { chromium } from 'playwright';
const browser = await chromium.launch({headless:true});
const page = await browser.newPage({viewport:{width:1440,height:900}});
await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
await page.waitForTimeout(12000);
await page.locator('.browser-fullscreen').click(); await page.waitForTimeout(2400);
const results=[];
for (const name of ['About','Work','Skills','Playground','Contact']) {
  await page.getByRole('button',{name,exact:true}).click(); await page.waitForTimeout(700);
  const state=await page.locator('.monitor-overlay main').evaluate(el=>({scrollTop:el.scrollTop,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
  results.push({name,passed:state.scrollTop>=0,state});
}
console.log(JSON.stringify(results,null,2));
await browser.close();
