const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');

// --- CONFIG ---
const BASE_DIR = path.join(__dirname, 'clients');
const MY_EMAIL = 'rishabpoddar2012@gmail.com'; // Using your verified email

// --- AUTH LOADER ---
function getMailPass() {
    try {
        // Reads from .mail_auth file in root workspace
        const rootPath = path.resolve('/home/ubuntu/clawd/.mail_auth');
        return fs.readFileSync(rootPath, 'utf8').trim().split('=')[1];
    } catch (e) {
        console.error("❌ Mail Auth not found. Ensure .mail_auth exists in root.");
        process.exit(1);
    }
}

// --- MODULE: FOLDER GENERATOR ---
function createFolderStructure(clientName) {
    const clientSlug = clientName.toLowerCase().replace(/\s+/g, '-');
    const clientPath = path.join(BASE_DIR, clientSlug);
    
    const folders = ['01_Legal', '02_Assets', '03_Deliverables', '04_Reports'];
    
    if (!fs.existsSync(clientPath)) {
        fs.mkdirSync(clientPath, { recursive: true });
    }
    folders.forEach(folder => {
        const p = path.join(clientPath, folder);
        if (!fs.existsSync(p)) fs.mkdirSync(p);
    });
    
    return { clientPath, clientSlug };
}

// --- MODULE: CONTRACT GENERATOR ---
function generateContract(clientName, servicePackage, price, outputDir) {
    const doc = new PDFDocument();
    const fileName = `Contract_${clientName.replace(/\s+/g, '_')}_2026.pdf`;
    const filePath = path.join(outputDir, fileName);
    
    doc.pipe(fs.createWriteStream(filePath));
    
    // Simple Contract Content
    doc.fontSize(20).text('AGENCY SERVICE AGREEMENT', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Prepared for: ${clientName}`);
    doc.text(`Date: ${new Date().toDateString()}`);
    doc.moveDown();
    doc.text(`Package: ${servicePackage}`);
    doc.text(`Monthly Retainer: $${price}`);
    doc.moveDown(2);
    doc.text('Terms: Payment due Net-7. Services commence immediately upon signature.');
    
    doc.end();
    
    // Wait for file write to finish (hacky promise)
    return new Promise((resolve) => {
        doc.on('end', () => resolve(filePath));
    });
}

// --- MODULE: EMAIL SENDER ---
async function sendWelcomeEmail(clientName, clientEmail, contractPath) {
    const pass = getMailPass();
    
    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: MY_EMAIL, pass: pass }
    });

    const mailOptions = {
        from: `"Rishab (Automation Agency)" <${MY_EMAIL}>`,
        to: clientEmail, // Sending to "Client"
        subject: `Welcome to the Future of Ops | ${clientName} x Rishab`,
        html: `
            <h2>Welcome Aboard, ${clientName}! 🚀</h2>
            <p>We are thrilled to start automating your workflow.</p>
            <p><strong>Next Steps:</strong></p>
            <ol>
                <li>Review and Sign the attached <strong>Agreement</strong>.</li>
                <li>Upload your brand assets to the <a href="#">Shared Drive</a> (Created).</li>
                <li>Book your <a href="#">Kickoff Call</a>.</li>
            </ol>
            <p>Let's build systems that scale.</p>
            <br>
            <p>Best,<br>Rishab Poddar</p>
        `,
        attachments: [
            {
                filename: path.basename(contractPath),
                path: contractPath
            }
        ]
    };

    try {
        let info = await transporter.sendMail(mailOptions);
        console.log(`📧 Email Sent: ${info.messageId}`);
    } catch (e) {
        console.error("❌ Email Failed:", e);
    }
}

// --- MAIN RUNNER ---
async function run() {
    const clientName = process.argv[2] || "Zepto";
    const clientEmail = process.argv[3] || MY_EMAIL; // Default to self for testing
    
    console.log(`⚙️  Running ACOS for: ${clientName}`);
    
    // 1. Folders
    const { clientPath } = createFolderStructure(clientName);
    console.log(`📂 Folders Ready`);
    
    // 2. Contract
    const legalPath = path.join(clientPath, '01_Legal');
    const contractPath = await generateContract(clientName, "Full Automation Suite", "3000", legalPath);
    console.log(`📄 Contract Generated: ${path.basename(contractPath)}`);
    
    // 3. Email
    console.log(`📨 Sending Welcome Email to ${clientEmail}...`);
    // Wait a sec for PDF to finalize on disk
    setTimeout(async () => {
        await sendWelcomeEmail(clientName, clientEmail, contractPath);
        console.log(`✅ ONBOARDING COMPLETE.`);
    }, 1000);
}

run();
