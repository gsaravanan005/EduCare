const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    // Log console messages
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    
    await page.goto('http://localhost:5173/warden-dashboard', { waitUntil: 'networkidle0' });
    
    const rootHtml = await page.$eval('#root', el => el.innerHTML);
    console.log('--- ROOT HTML LENGTH ---');
    console.log(rootHtml.length);
    console.log('--- ROOT HTML SNIPPET ---');
    console.log(rootHtml.substring(0, 500));
    
    await browser.close();
  } catch (err) {
    console.error(err);
  }
})();
