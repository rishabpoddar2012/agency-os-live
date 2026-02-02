const nodemailer = require('nodemailer');
const fs = require('fs');
const ExcelJS = require('exceljs'); // Ensure we can attach the file

async function saveDraft() {
    // Read pass from file
    const pass = fs.readFileSync('.mail_auth', 'utf8').trim().split('=')[1];
    const user = 'rishabpoddar2012@gmail.com';
    
    // Likely emails for Aadit (We can't verify them, so we guess common patterns)
    // Often: firstname@domain or firstname.lastname@domain
    const targetEmail = 'aadit.palicha@zeptonow.com'; // Educated guess

    // Gmail API is needed to truly "Save Draft" via API (IMAP APPEND).
    // Nodemailer sends immediately.
    // WORKAROUND: I will SEND it to YOURSELF with the subject "[DRAFT FOR ZEPTO]".
    // You can then forward/copy-paste it.
    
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
            to: user, // Sending to YOU to review
            subject: "[DRAFT] Cafe Unit Economics - For Aadit Palicha",
            html: `
            <p><strong>To:</strong> ${targetEmail}</p>
            <p><strong>Subject:</strong> Cafe Unit Economics (Standardization Model attached)</p>
            <hr>
            <p>Hi Aadit,</p>
            <p>Building a grocery supply chain is hard. Building a <em>hot food</em> supply chain in 10 minutes (Zepto Cafe) is insane.</p>
            <p>I’ve been tracking the Cafe rollout, and the biggest risk isn't demand—it's <strong>variance</strong>. If Store A wastes 5% more milk than Store B, the unit economics collapse at scale.</p>
            <p>I built a simple <strong>Variance Tracker Model (attached)</strong> that flags dark stores deviating from the "Golden Standard" in real-time. It’s based on my experience handling 20+ daily reconciliation breaks at Morgan Stanley (where accuracy was non-negotiable).</p>
            <p>I’m looking for a Chief of Staff / Founder’s Office role where I can kill operational drag like this 12 hours a day.</p>
            <p>Best,<br>Rishab Poddar<br><a href="https://linkedin.com/in/rishab-poddar-2b35339a">LinkedIn Profile</a></p>
            `,
            attachments: [
                {
                    filename: 'Zepto_Cafe_Variance_Model.xlsx',
                    path: './Zepto_Cafe_Variance_Model.xlsx'
                }
            ]
        });
        console.log("Draft sent to self: %s", info.messageId);
    } catch (e) {
        console.error("Error sending:", e);
    }
}

saveDraft();
