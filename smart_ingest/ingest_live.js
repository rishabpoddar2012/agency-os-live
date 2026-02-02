const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const nodemailer = require('nodemailer');

// --- CONFIG ---
const MY_EMAIL = 'rishabpoddar2012@gmail.com';
const ROOT = path.join(__dirname);
const DROPZONE = path.join(ROOT, 'dropzone');

// --- LOAD SECRETS ---
function getSlackWebhook() {
    const rootPath = path.resolve('/home/ubuntu/clawd/.slack_config');
    return fs.readFileSync(rootPath, 'utf8').trim().split('=')[1];
}

function getMailPass() {
    const rootPath = path.resolve('/home/ubuntu/clawd/.mail_auth');
    return fs.readFileSync(rootPath, 'utf8').trim().split('=')[1];
}

const SERVICE_KEY = path.resolve('/home/ubuntu/clawd/.google_service_account.json');

// --- G-DRIVE SETUP ---
const auth = new google.auth.GoogleAuth({
    keyFile: SERVICE_KEY,
    scopes: ['https://www.googleapis.com/auth/drive'],
});
const drive = google.drive({ version: 'v3', auth });

// --- MODULE: SLACK ---
async function notifySlack(message) {
    const webhookUrl = getSlackWebhook();
    try {
        await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: message })
        });
        console.log("🔔 Slack Alert Sent.");
    } catch (e) {
        console.error("❌ Slack Failed:", e);
    }
}

// --- MODULE: DRIVE FOLDERS ---
async function createDriveFolder(folderName, parentId = null) {
    const fileMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
    };
    if (parentId) {
        fileMetadata.parents = [parentId];
    }
    try {
        const file = await drive.files.create({
            resource: fileMetadata,
            fields: 'id, webViewLink',
        });
        return { id: file.data.id, link: file.data.webViewLink };
    } catch (err) {
        console.error("❌ Drive Create Failed:", err);
        return null;
    }
}

// --- MAIN INGEST LOGIC ---
async function processClient(clientName) {
    console.log(`🚀 ACTIVATING SMART INGEST FOR: ${clientName}`);
    
    // 1. Create Root Folder on Drive
    console.log("☁️ Creating Google Drive Infrastructure...");
    const root = await createDriveFolder(`${clientName} [CLIENT]`);
    
    if (root) {
        console.log(`✅ Drive Created: ${root.link}`);
        await notifySlack(`🚀 *New Client Onboarded:* ${clientName}\n📂 Drive: ${root.link}`);
        
        // Create Subfolders
        const subfolders = ['01_Legal', '02_Assets', '03_Finance'];
        for (const sub of subfolders) {
            await createDriveFolder(sub, root.id);
        }
        
        // 2. Simulate File Sorting (Local Dropzone -> Drive Upload would go here)
        // For prototype, we just verify folder structure exists remotely.
        
        // 3. Send Welcome Email
        sendEmail(clientName, root.link);
    }
}

async function sendEmail(clientName, driveLink) {
    const pass = getMailPass();
    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: MY_EMAIL, pass: pass }
    });

    try {
        await transporter.sendMail({
            from: `"Rishab (Agency)" <${MY_EMAIL}>`,
            to: MY_EMAIL, // Sending to YOU (Simulating Client)
            subject: `[ACTION REQUIRED] Project Setup: ${clientName}`,
            html: `
                <h3>Welcome to the Agency, ${clientName}!</h3>
                <p>We have provisioned your secure workspace.</p>
                <p><strong>Please upload your assets here:</strong><br>
                <a href="${driveLink}">${driveLink}</a></p>
                <p>Our bots will automatically sort your files and notify the team.</p>
            `
        });
        console.log("📧 Welcome Email Sent.");
        await notifySlack(`📧 Welcome Email dispatched to ${clientName}.`);
    } catch (e) {
        console.error("❌ Email Failed:", e);
    }
}

// Run Prototype
processClient("Zepto Cafe (Live Test)");
