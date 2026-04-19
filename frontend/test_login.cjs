const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    // Log console messages to catch React errors
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    
    console.log("Navigating to login...");
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    
    console.log("Entering credentials...");
    await page.type('input[type="text"]', 'warden@test.com');
    await page.type('input[type="password"]', 'password');
    
    console.log("Submitting login form...");
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
      page.click('button[type="submit"]')
    ]);
    
    const url = page.url();
    console.log('NEW URL:', url);
    
    const rootHtml = await page.$eval('#root', el => el.innerHTML);
    console.log('--- ROOT HTML LENGTH ---');
    console.log(rootHtml.length);
    if (rootHtml.length > 0) {
        console.log("SUCCESS: Dashboard rendered content.");
    } else {
        console.log("FAIL: Dashboard is completely blank.");
    }
    
    await browser.close();
  } catch (err) {
    console.error("Puppeteer Error:", err);
  }
})();
