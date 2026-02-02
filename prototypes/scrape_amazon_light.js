const cheerio = require('cheerio');

async function scrapeAmazonLight(product) {
    const url = `https://www.amazon.in/s?k=${encodeURIComponent(product)}`;
    console.log(`🔎 Searching Amazon India (Light Mode) for: ${product}...`);
    
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5'
            }
        });
        
        const html = await response.text();
        const $ = cheerio.load(html);
        const items = [];

        $('.s-result-item[data-component-type="s-search-result"]').each((i, el) => {
            const title = $(el).find('h2 a span').text();
            const priceWhole = $(el).find('.a-price-whole').text();
            
            if (title && priceWhole) {
                items.push({
                    platform: 'Amazon',
                    title: title,
                    price: parseInt(priceWhole.replace(/,/g, '')),
                });
            }
        });

        return items.slice(0, 5);

    } catch (e) {
        console.error("Scrape Failed:", e.message);
        return [];
    }
}

async function run() {
    const query = process.argv[2] || "iPhone 15";
    const data = await scrapeAmazonLight(query);
    
    console.log("\n📦 SCRAPE RESULTS:");
    if (data.length === 0) {
        console.log("No results found (Amazon likely blocked the request).");
    } else {
        data.forEach(item => {
            console.log(`[${item.platform}] ₹${item.price} | ${item.title.substring(0, 50)}...`);
        });
    }
}

run();
