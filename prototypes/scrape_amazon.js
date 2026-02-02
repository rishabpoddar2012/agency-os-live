const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

async function scrapeAmazon(product) {
    const browser = await puppeteer.launch({
        headless: "new", // Headless mode (no visible UI)
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    // Mask as a real Mac User
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    const url = `https://www.amazon.in/s?k=${encodeURIComponent(product)}`;
    console.log(`🔎 Searching Amazon India for: ${product}...`);
    
    try {
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        
        // Wait for product list
        await page.waitForSelector('.s-result-item');
        
        // Extract Data
        const results = await page.evaluate(() => {
            const items = [];
            document.querySelectorAll('.s-result-item[data-component-type="s-search-result"]').forEach(el => {
                const title = el.querySelector('h2 a span')?.innerText;
                const priceWhole = el.querySelector('.a-price-whole')?.innerText;
                const rating = el.querySelector('.a-icon-alt')?.innerText;
                
                if (title && priceWhole) {
                    items.push({
                        platform: 'Amazon',
                        title: title,
                        price: parseInt(priceWhole.replace(/,/g, '')),
                        rating: rating || 'N/A'
                    });
                }
            });
            return items.slice(0, 5); // Return top 5
        });
        
        return results;

    } catch (e) {
        console.error("Amazon Scraping Failed:", e.message);
        return [];
    } finally {
        await browser.close();
    }
}

async function run() {
    const query = process.argv[2] || "iPhone 15";
    const data = await scrapeAmazon(query);
    
    console.log("\n📦 SCRAPE RESULTS:");
    if (data.length === 0) {
        console.log("No results found (or bot detected).");
    } else {
        data.forEach(item => {
            console.log(`[${item.platform}] ₹${item.price} | ${item.title.substring(0, 50)}...`);
        });
        
        // Find Cheapest
        const cheapest = data.reduce((prev, curr) => prev.price < curr.price ? prev : curr);
        console.log(`\n🏆 BEST DEAL: ₹${cheapest.price} (${cheapest.title.substring(0, 30)}...)`);
    }
}

run();
