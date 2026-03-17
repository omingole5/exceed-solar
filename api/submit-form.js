const nodemailer = require('nodemailer');
const {
    normalizePayload,
    validatePayload,
    buildMailArtifacts
} = require('../lib/form-mailer');

function parseBody(req) {
    if (!req.body) {
        return {};
    }

    if (typeof req.body === 'string') {
        return JSON.parse(req.body);
    }

    return req.body;
}

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method not allowed.' });
    }

    const senderEmail = process.env.GMAIL_SENDER_EMAIL;
    const appPassword = process.env.GMAIL_APP_PASSWORD;
    const recipientEmail = process.env.FORM_RECIPIENT_EMAIL || senderEmail;

    if (!senderEmail || !appPassword || !recipientEmail) {
        return res.status(500).json({ error: 'Mail server is not configured.' });
    }

    let payload;

    try {
        payload = normalizePayload(parseBody(req));
    } catch (error) {
        return res.status(400).json({ error: 'Invalid request payload.' });
    }

    if (payload.website) {
        return res.status(200).json({ ok: true });
    }

    payload.formType = payload.formType === 'quote' ? 'quote' : 'contact';

    const validationError = validatePayload(payload);
    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: senderEmail,
            pass: appPassword
        }
    });

    try {
        const mailArtifacts = await buildMailArtifacts(payload);
        await transporter.sendMail({
            from: `"Exceed Solar Website" <${senderEmail}>`,
            to: recipientEmail,
            replyTo: payload.email,
            subject: mailArtifacts.subject,
            text: mailArtifacts.text,
            html: mailArtifacts.html,
            attachments: [mailArtifacts.attachment]
        });

        return res.status(200).json({ ok: true });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to send email.' });
    }
};
