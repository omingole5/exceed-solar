const nodemailer = require('nodemailer');
const {
    normalizePayload,
    validatePayload,
    buildMailArtifacts
} = require('../../lib/form-mailer');

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers: { Allow: 'POST' },
            body: JSON.stringify({ error: 'Method not allowed.' })
        };
    }

    const senderEmail = process.env.GMAIL_SENDER_EMAIL;
    const appPassword = process.env.GMAIL_APP_PASSWORD;
    const recipientEmail = process.env.FORM_RECIPIENT_EMAIL || senderEmail;

    if (!senderEmail || !appPassword || !recipientEmail) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Mail server is not configured.' })
        };
    }

    let payload;

    try {
        payload = normalizePayload(JSON.parse(event.body || '{}'));
    } catch (error) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: 'Invalid request payload.' })
        };
    }

    if (payload.website) {
        return {
            statusCode: 200,
            body: JSON.stringify({ ok: true })
        };
    }

    payload.formType = payload.formType === 'quote' ? 'quote' : 'contact';

    const validationError = validatePayload(payload);
    if (validationError) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: validationError })
        };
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

        return {
            statusCode: 200,
            body: JSON.stringify({ ok: true })
        };
    } catch (error) {
        console.error('Email send error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ 
                error: 'Failed to send email.',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            })
        };
    }
};
