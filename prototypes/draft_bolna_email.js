const nodemailer = require('nodemailer');
const fs = require('fs');

async function draftBolna() {
    const pass = fs.readFileSync('.mail_auth', 'utf8').trim().split('=')[1];
    const user = 'rishabpoddar2012@gmail.com';
    
    // Founders: Maitreya Wagh and Prateek Sachan
    // Patterns to try: firstname@bolna.ai, firstname@bolna.dev (since they are devs)
    // Most AI startups use .ai or .com
    // Let's target BOTH founders in the "To" line to maximize impact.
    
    // Common startup email patterns:
    // maitreya@bolna.ai
    // prateek@bolna.ai
    // maitreya@bolna.com
    
    // We will list them in the draft body so Rishab can choose/verify.
    
    const targetEmails = "maitreya@bolna.ai, prateek@bolna.ai"; 

    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: user,
            pass: pass
        }
    });

    try {
        let info = await transporter.sendMail({
            from: `"Rishab Poddar" <${user}>`,
            to: user, // Sending to YOU to review/forward
            subject: "[DRAFT] Solving the 'Tier-2 Language' Latency for Bolna",
            html: `
            <p><strong>To:</strong> ${targetEmails} (Verify domain, might be .dev or .com)</p>
            <p><strong>Subject:</strong> Solving the 'Tier-2 Language' Latency for Bolna</p>
            <hr>
            <p>Hi Maitreya and Prateek,</p>
            <p>Saw the GC news—congrats. Getting rejected by YC 5 times and then forcing them to let you in via revenue is the ultimate signal. Respect.</p>
            <p>I’ve been testing voice agents (Vapi, Retell, etc.) for Indian use cases, and the bottleneck is always the same: <strong>Tier-2 Language Latency.</strong> English works fine, but Hindi/Marathi orchestration often lags on the STT layer, killing the "human" vibe.</p>
            <p>I built a small "Use Case Library" (Excel) mapping where Bolna outperforms Vapi specifically in mixed-language (Hinglish) contexts. I think this is your killer sales asset for Indian BPOs.</p>
            <p>I’m looking to join a team where I can build these kinds of operational assets daily. I don’t just "do ops"—I build the infrastructure that lets Sales sell faster.</p>
            <p>Open to a 10-min chat? I can walk you through the library.</p>
            <p>Best,<br>Rishab Poddar<br><a href="https://linkedin.com/in/rishab-poddar-2b35339a">LinkedIn Profile</a></p>
            `
        });
        console.log("Draft sent to self: %s", info.messageId);
    } catch (e) {
        console.error("Error sending:", e);
    }
}

draftBolna();
