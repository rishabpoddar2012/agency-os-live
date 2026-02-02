const express = require('express');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;

app.use(bodyParser.json());

// --- LOGGING ---
function logEvent(msg) {
    const ts = new Date().toISOString();
    console.log(`[${ts}] ${msg}`);
    fs.appendFileSync('system_logs.txt', `[${ts}] ${msg}\n`);
}

// --- ENDPOINT: ONBOARD CLIENT ---
app.post('/onboard', (req, res) => {
    const { clientName, email, packageType } = req.body;

    if (!clientName || !email) {
        return res.status(400).json({ error: "Missing clientName or email" });
    }

    logEvent(`🚀 TRIGGER RECEIVED: Onboard ${clientName} (${packageType})`);

    // Execute the Ingest Script (The "Worker")
    // We pass arguments to the script we built earlier
    const scriptPath = path.join(__dirname, 'ingest_live.js');
    const cmd = `node "${scriptPath}" "${clientName}"`;

    exec(cmd, (error, stdout, stderr) => {
        if (error) {
            logEvent(`❌ EXEC ERROR: ${error.message}`);
            return;
        }
        logEvent(`✅ SUCCESS: \n${stdout}`);
    });

    // Reply immediately to the Webhook sender (e.g. Typeform)
    res.json({ status: "processing", message: `Onboarding started for ${clientName}` });
});

// --- STATUS CHECK ---
app.get('/status', (req, res) => {
    res.json({ status: "online", role: "AgencyOS Orchestrator" });
});

app.listen(PORT, () => {
    logEvent(`🤖 AGENCY SERVER LISTENING ON PORT ${PORT}`);
});
