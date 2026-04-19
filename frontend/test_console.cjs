const puppeteer = require('puppeteer');

(async () => {
    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();

        page.on('console', msg => {
            if(msg.type() === 'error') {
                console.log(`PAGE ERROR: ${msg.text()}`);
            }
        });

        page.on('pageerror', error => {
            console.log(`UNCAUGHT EXCEPTION: ${error.message}`);
        });

        console.log("Navigating to dashboard...");
        await page.goto('http://localhost:5173/warden-dashboard', { waitUntil: 'networkidle0', timeout: 10000 });
        console.log("Navigation complete.");
        
        await browser.close();
    } catch (e) {
        console.error("Puppeteer error:", e.message);
    }
})();
