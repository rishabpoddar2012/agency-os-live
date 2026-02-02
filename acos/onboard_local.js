const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

// --- CONFIG ---
const BASE_DIR = path.join(__dirname, 'clients');

// --- MODULE: FOLDER GENERATOR ---
function createFolderStructure(clientName) {
    const clientSlug = clientName.toLowerCase().replace(/\s+/g, '-');
    const clientPath = path.join(BASE_DIR, clientSlug);
    
    const folders = [
        '01_Legal',
        '02_Assets',
        '03_Deliverables',
        '04_Reports'
    ];
    
    if (!fs.existsSync(clientPath)) {
        fs.mkdirSync(clientPath, { recursive: true });
        console.log(`✅ Created Root: ${clientPath}`);
    } else {
        console.log(`⚠️ Client folder exists: ${clientPath}`);
    }

    folders.forEach(folder => {
        const p = path.join(clientPath, folder);
        if (!fs.existsSync(p)) {
            fs.mkdirSync(p);
            console.log(`   📂 Created: ${folder}`);
        }
    });
    
    return { clientPath, clientSlug };
}

// --- MODULE: CONTRACT GENERATOR ---
function generateContract(clientName, servicePackage, price, outputDir) {
    const doc = new PDFDocument();
    const fileName = `Contract_${clientName.replace(/\s+/g, '_')}_2026.pdf`;
    const filePath = path.join(outputDir, fileName);
    
    doc.pipe(fs.createWriteStream(filePath));
    
    // Header
    doc.fontSize(25).text('SERVICE AGREEMENT', { align: 'center' });
    doc.moveDown();
    
    // Body
    doc.fontSize(12).text(`This agreement is made effective as of ${new Date().toDateString()}.`);
    doc.moveDown();
    doc.text(`BETWEEN: Rishab Poddar (Provider)`);
    doc.text(`AND: ${clientName} (Client)`);
    doc.moveDown();
    
    doc.fontSize(14).text('1. SCOPE OF SERVICES', { underline: true });
    doc.fontSize(12).text(`Provider agrees to deliver the following package: ${servicePackage}`);
    doc.moveDown();
    
    doc.fontSize(14).text('2. FEES', { underline: true });
    doc.fontSize(12).text(`Total Investment: $${price} USD/month`);
    doc.moveDown();
    
    doc.fontSize(14).text('3. TIMELINE', { underline: true });
    doc.fontSize(12).text(`Project Start Date: Immediate upon signature.`);
    doc.moveDown();
    
    // Signature
    doc.moveDown(4);
    doc.text('__________________________            __________________________');
    doc.text('Rishab Poddar                         Client Signature');
    
    doc.end();
    console.log(`   📄 Generated Contract: ${fileName}`);
    return filePath;
}

// --- MAIN RUNNER ---
function onboardClient(name, pack, price) {
    console.log(`🚀 STARTING ONBOARDING FOR: ${name}`);
    
    // 1. Create Folders
    const { clientPath } = createFolderStructure(name);
    
    // 2. Generate Contract
    const legalPath = path.join(clientPath, '01_Legal');
    generateContract(name, pack, price, legalPath);
    
    console.log(`✨ ONBOARDING COMPLETE for ${name}\n`);
}

// --- TEST ---
const client = process.argv[2] || "Zepto Cafe";
onboardClient(client, "Automation Audit + Implementation", "2500");
