const nodemailer = require('nodemailer');
const fs = require('fs');

async function sendTest() {
    // Read pass from file
    const pass = fs.readFileSync('.mail_auth', 'utf8').trim().split('=')[1];
    const user = process.argv[2]; // Need user email
    
    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: user,
            pass: pass
        }
    });

    try {
        let info = await transporter.sendMail({
            from: `"Ken (AI Assistant)" <${user}>`,
            to: user, // Send to self
            subject: "🐼 Connection Established: Ken is Online",
            text: "This is a test email from your AI Assistant, Ken. If you are reading this, I now have full control of your outgoing mail. Let's get to work."
        });
        console.log("Message sent: %s", info.messageId);
    } catch (e) {
        console.error("Error sending:", e);
    }
}

if (process.argv[2]) {
    sendTest();
} else {
    console.log("Usage: node mail_test.js <your_email>");
}
