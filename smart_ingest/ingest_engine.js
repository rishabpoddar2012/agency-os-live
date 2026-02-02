const fs = require('fs');
const path = require('path');

// --- CONFIG ---
const ROOT = path.join(__dirname);
const DROPZONE = path.join(ROOT, 'dropzone');
const DESTINATIONS = {
    LEGAL: path.join(ROOT, 'Legal_Docs'),
    DESIGN: path.join(ROOT, 'Design_Assets'),
    FINANCE: path.join(ROOT, 'CRM_Uploads'),
    REJECTED: path.join(ROOT, 'Rejected')
};

// --- SIMULATED AI CLASSIFIER ---
// In the real product, this calls OpenAI Vision API or OCR
function classifyFile(filename) {
    const lower = filename.toLowerCase();
    
    // 1. Legal Docs
    if (lower.includes('contract') || lower.includes('agreement') || lower.includes('msa') || lower.includes('nda')) {
        return 'LEGAL';
    }
    // 2. Design Assets
    if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.svg') || lower.includes('logo')) {
        return 'DESIGN';
    }
    // 3. Finance/CRM
    if (lower.includes('invoice') || lower.includes('tax') || lower.includes('gst') || lower.includes('csv')) {
        return 'FINANCE';
    }
    
    return 'UNKNOWN';
}

// --- MAIN WATCHER ---
function watchFolder() {
    console.log(`👀 Smart Ingest Watching: ${DROPZONE}`);
    
    fs.watch(DROPZONE, (eventType, filename) => {
        if (eventType === 'rename' && filename && !filename.startsWith('.')) {
            const filePath = path.join(DROPZONE, filename);
            
            // Check if file still exists (it might be a 'delete' event)
            if (fs.existsSync(filePath)) {
                // Add small delay to ensure write is complete
                setTimeout(() => processFile(filename, filePath), 500);
            }
        }
    });
}

function processFile(filename, filePath) {
    console.log(`\n📥 Detected: ${filename}`);
    
    // 1. Classify
    const category = classifyFile(filename);
    console.log(`🧠 AI Analysis: Category = ${category}`);
    
    // 2. Route
    let destFolder;
    if (category === 'UNKNOWN') {
        destFolder = DESTINATIONS.REJECTED;
        console.log(`⚠️ Unknown Type -> Sending to Manual Review`);
    } else {
        destFolder = DESTINATIONS[category];
        console.log(`✅ Verified -> Routing to ${category} Dept`);
    }
    
    // 3. Move
    const newPath = path.join(destFolder, filename);
    try {
        fs.renameSync(filePath, newPath);
        console.log(`🚚 Moved to: ${newPath}`);
        
        // 4. Simulate CRM Update (Webhook)
        if (category === 'FINANCE') {
            console.log(`🔔 [Webhook] Updating Salesforce: "Received ${filename}"`);
        }
        if (category === 'LEGAL') {
            console.log(`🔔 [Webhook] Notifying Legal Team on Slack`);
        }
    } catch (e) {
        console.error(`❌ Move failed: ${e.message}`);
    }
}

// --- MOCK FILE GENERATOR (For Demo) ---
function generateMockFiles() {
    console.log("\n--- SIMULATING CLIENT UPLOADS ---");
    const mocks = [
        { name: 'Zepto_MSA_Signed.pdf', delay: 1000 },
        { name: 'Zepto_Logo_Final.png', delay: 2000 },
        { name: 'Q3_Tax_Filings.csv', delay: 3000 },
        { name: 'Random_Selfie.jpg', delay: 4000 } // Should go to design or rejected depending on logic
    ];
    
    mocks.forEach(f => {
        setTimeout(() => {
            fs.writeFileSync(path.join(DROPZONE, f.name), "DUMMY CONTENT");
        }, f.delay);
    });
}

// Run
watchFolder();
generateMockFiles();
