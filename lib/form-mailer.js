const PDFDocument = require('pdfkit');

const REQUIRED_FIELDS = {
    contact: ['name', 'phone', 'email', 'message'],
    quote: [
        'fullName',
        'phone',
        'email',
        'propertyType',
        'roofType',
        'address',
        'city',
        'pincode',
        'roofArea',
        'monthlyBill',
        'systemType',
        'timeline',
        'consent'
    ]
};

const FIELD_FORMATTERS = {
    formType: (value) => value === 'quote' ? 'Quote Request' : 'Contact Inquiry',
    sourcePage: (value) => value || '/',
    submittedAt: (value) => formatSubmittedAt(value),
    monthlyBill: (value) => formatCurrency(value),
    monthlyUnits: (value) => `${value} units`,
    tariffRate: (value) => `${value}/unit`,
    roofArea: (value) => `${value} sq.ft.`,
    preferredCapacity: (value) => expandOption(value),
    systemType: (value) => expandOption(value),
    timeline: (value) => expandOption(value),
    propertyType: (value) => expandOption(value),
    roofType: (value) => expandOption(value),
    roofOrientation: (value) => expandOption(value),
    hearAbout: (value) => expandOption(value),
    connection: (value) => expandOption(value),
    budget: (value) => expandBudget(value),
    siteVisit: (value) => value === 'Yes' ? 'Requested' : 'Not requested',
    subsidyHelp: (value) => value === 'Yes' ? 'Requested' : 'Not requested',
    financing: (value) => value === 'Yes' ? 'Requested' : 'Not requested',
    consent: (value) => value === 'Yes' ? 'Provided' : 'Not provided'
};

const SECTION_CONFIG = {
    contact: [
        {
            title: 'Lead Summary',
            keys: ['name', 'phone', 'email', 'subject', 'submittedAt', 'sourcePage']
        },
        {
            title: 'Inquiry Details',
            keys: ['message']
        }
    ],
    quote: [
        {
            title: 'Lead Summary',
            keys: ['fullName', 'phone', 'altPhone', 'email', 'city', 'timeline', 'submittedAt', 'sourcePage']
        },
        {
            title: 'Property Details',
            keys: ['propertyType', 'roofType', 'address', 'pincode', 'roofArea', 'roofOrientation']
        },
        {
            title: 'Energy Profile',
            keys: ['monthlyBill', 'monthlyUnits', 'tariffRate', 'connection']
        },
        {
            title: 'System Preferences',
            keys: ['systemType', 'preferredCapacity', 'budget']
        },
        {
            title: 'Execution Requirements',
            keys: ['siteVisit', 'subsidyHelp', 'financing', 'hearAbout', 'requirements', 'consent']
        }
    ]
};

function labelize(key) {
    return key
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizePayload(body) {
    const payload = {};

    Object.entries(body).forEach(([key, value]) => {
        payload[key] = typeof value === 'string' ? value.trim() : value;
    });

    return payload;
}

function validatePayload(payload) {
    const formType = payload.formType === 'quote' ? 'quote' : 'contact';

    for (const field of REQUIRED_FIELDS[formType]) {
        if (!payload[field] || payload[field] === 'No') {
            return `Missing required field: ${labelize(field)}`;
        }
    }

    if (payload.phone && !/^[0-9]{10}$/.test(String(payload.phone).replace(/\s+/g, ''))) {
        return 'Phone number must be a valid 10-digit number.';
    }

    if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        return 'Email address is invalid.';
    }

    if (payload.pincode && !/^[0-9]{6}$/.test(String(payload.pincode))) {
        return 'Pincode must be a valid 6-digit number.';
    }

    return null;
}

function formatSubmittedAt(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata'
    }).format(date);
}

function formatCurrency(value) {
    if (!value) return '-';
    const amount = Number(value);
    if (Number.isNaN(amount)) {
        return value;
    }

    return `Rs ${Math.round(amount).toLocaleString('en-IN')}`;
}

function expandOption(value) {
    if (!value) return '-';
    return String(value)
        .split('-')
        .map((part) => part.toUpperCase() === 'KW' ? 'kW' : part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function expandBudget(value) {
    if (!value) return '-';
    const normalized = String(value);
    if (normalized === 'flexible') return 'Flexible';

    return normalized
        .replace('lakh', ' Lakh')
        .replace('plus', '+')
        .replace('under-', 'Under Rs ')
        .replace(/-/g, ' to Rs ')
        .replace('Rs ', 'Rs ');
}

function formatFieldValue(key, value) {
    if (value === undefined || value === null || value === '') {
        return '-';
    }

    const formatter = FIELD_FORMATTERS[key];
    if (formatter) {
        return formatter(value);
    }

    if (value === 'Yes' || value === 'No') {
        return value;
    }

    return String(value);
}

function getSections(payload) {
    const formType = payload.formType === 'quote' ? 'quote' : 'contact';
    return SECTION_CONFIG[formType]
        .map((section) => {
            const fields = section.keys
                .map((key) => {
                    const rawValue = payload[key];
                    if (rawValue === undefined || rawValue === null || rawValue === '') {
                        return null;
                    }

                    return {
                        key,
                        label: labelize(key),
                        value: formatFieldValue(key, rawValue)
                    };
                })
                .filter(Boolean);

            return fields.length ? { title: section.title, fields } : null;
        })
        .filter(Boolean);
}

function getSummaryCards(payload) {
    const isQuote = payload.formType === 'quote';
    const customerName = payload.fullName || payload.name || 'Website Lead';
    const city = payload.city || 'Not provided';

    return [
        { label: 'Lead Type', value: formatFieldValue('formType', payload.formType) },
        { label: 'Customer', value: customerName },
        { label: 'Phone', value: payload.phone || '-' },
        { label: 'Email', value: payload.email || '-' },
        { label: isQuote ? 'Location' : 'Subject', value: isQuote ? city : (formatFieldValue('subject', payload.subject) || 'General Inquiry') },
        { label: isQuote ? 'Timeline' : 'Submitted', value: isQuote ? formatFieldValue('timeline', payload.timeline) : formatFieldValue('submittedAt', payload.submittedAt) }
    ];
}

function getSubject(payload) {
    const customerName = payload.fullName || payload.name || 'Website Lead';
    const subjectPrefix = payload.formType === 'quote' ? 'Quote Request' : 'Contact Inquiry';
    const subjectTail = payload.formType === 'quote'
        ? [payload.city, payload.phone].filter(Boolean).join(' | ')
        : [payload.subject, payload.phone].filter(Boolean).join(' | ');

    return subjectTail ? `${subjectPrefix} - ${customerName} - ${subjectTail}` : `${subjectPrefix} - ${customerName}`;
}

function buildHtmlBody(payload) {
    const sections = getSections(payload);
    const summaryRows = getSummaryCards(payload)
        .map((item) => `
            <tr>
                <td style="padding:10px 14px;border-bottom:1px solid #e6ebdf;width:34%;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#6f7d68;background:#fbfaf5;">${escapeHtml(item.label)}</td>
                <td style="padding:10px 14px;border-bottom:1px solid #e6ebdf;font-size:15px;font-weight:700;color:#16331a;line-height:1.45;">${escapeHtml(item.value)}</td>
            </tr>
        `)
        .join('');

    const sectionMarkup = sections.map((section) => {
        const rows = section.fields.map((field) => `
            <tr>
                <td style="padding:10px 12px;border-bottom:1px solid #e6ebdf;width:34%;font-weight:700;color:#27472b;background:#fbfaf5;">${escapeHtml(field.label)}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #e6ebdf;color:#243423;">${escapeHtml(field.value)}</td>
            </tr>
        `).join('');

        return `
            <div style="margin-top:22px;">
                <h3 style="margin:0 0 10px;font-size:16px;color:#16331a;">${escapeHtml(section.title)}</h3>
                <table style="width:100%;border-collapse:collapse;border:1px solid #d8e1d3;border-radius:12px;overflow:hidden;">
                    ${rows}
                </table>
            </div>
        `;
    }).join('');

    const leadBadge = payload.formType === 'quote' ? 'Quote Request' : 'Contact Inquiry';
    const customerName = payload.fullName || payload.name || 'Website Lead';

    return `
        <div style="margin:0;padding:24px;background:#eef1e8;font-family:Arial,sans-serif;color:#243423;">
            <div style="max-width:760px;margin:0 auto;background:#ffffff;border:1px solid #d8e1d3;border-radius:18px;overflow:hidden;">
                <div style="padding:24px 28px;background:linear-gradient(135deg,#084a5d 0%,#0b627c 70%,#1284a6 100%);color:#ffffff;">
                    <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;opacity:0.82;margin-bottom:10px;">Exceed Solar Lead Report</div>
                    <div style="font-size:28px;font-weight:700;line-height:1.2;margin-bottom:10px;">${escapeHtml(customerName)}</div>
                    <div style="display:inline-block;padding:8px 12px;border-radius:999px;background:#f4ead1;color:#16331a;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">${escapeHtml(leadBadge)}</div>
                    <p style="margin:16px 0 0;font-size:14px;line-height:1.6;max-width:560px;color:rgba(255,255,255,0.92);">
                        A new lead has been submitted through the Exceed Solar website. Review the execution summary below, then use the detailed record to plan follow-up.
                    </p>
                </div>
                <div style="padding:24px 28px 30px;">
                    <h2 style="margin:0 0 16px;font-size:18px;color:#16331a;">Execution Summary</h2>
                    <table style="width:100%;border-collapse:collapse;border:1px solid #d8e1d3;border-radius:12px;overflow:hidden;">
                        ${summaryRows}
                    </table>
                    ${sectionMarkup}
                    <div style="margin-top:22px;padding:14px 16px;background:#f8fbf4;border:1px dashed #b8c7af;border-radius:12px;font-size:12px;line-height:1.6;color:#4b5d49;">
                        PDF lead report attached for archival and forwarding.
                    </div>
                </div>
            </div>
        </div>
    `;
}

function buildTextBody(payload) {
    const sections = getSections(payload);
    const summary = getSummaryCards(payload)
        .map((item) => `${item.label}: ${item.value}`)
        .join('\n');
    const detailBlocks = sections.map((section) => {
        const lines = section.fields.map((field) => `${field.label}: ${field.value}`).join('\n');
        return `${section.title}\n${lines}`;
    }).join('\n\n');

    return [
        'Exceed Solar Lead Report',
        '',
        'Execution Summary',
        summary,
        '',
        detailBlocks,
        '',
        'PDF lead report attached.'
    ].join('\n');
}

function sanitizeFileName(value) {
    return String(value || 'lead')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 50) || 'lead';
}

function buildPdfAttachment(payload) {
    const sections = getSections(payload);
    const customerName = payload.fullName || payload.name || 'Website Lead';
    const formLabel = payload.formType === 'quote' ? 'Quote Request' : 'Contact Inquiry';
    const stamp = new Date(payload.submittedAt || Date.now()).toISOString().replace(/[:.]/g, '-');

    return new Promise((resolve, reject) => {
        const chunks = [];
        const doc = new PDFDocument({
            margin: 42,
            size: 'A4'
        });

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => {
            resolve({
                filename: `${payload.formType || 'lead'}-${sanitizeFileName(customerName)}-${stamp}.pdf`,
                content: Buffer.concat(chunks),
                contentType: 'application/pdf'
            });
        });
        doc.on('error', reject);

        doc.rect(0, 0, doc.page.width, 90).fill('#0b627c');
        doc.fillColor('#ffffff')
            .fontSize(11)
            .text('EXCEED SOLAR LEAD REPORT', 42, 26, { characterSpacing: 1.2 });
        doc.fontSize(22)
            .text(customerName, 42, 44);
        doc.fillColor('#16331a');

        doc.y = 110;
        doc.roundedRect(42, doc.y, doc.page.width - 84, 34, 12).fill('#f6f3ea');
        doc.fillColor('#6f7d68').fontSize(10).text('EXECUTION SUMMARY', 56, doc.y + 12, { characterSpacing: 1.1 });

        const summaryCards = getSummaryCards(payload);
        let rowY = doc.y + 50;
        summaryCards.forEach((item) => {
            doc.fillColor('#6f7d68').fontSize(9).text(item.label.toUpperCase(), 42, rowY, { width: 140 });
            doc.fillColor('#16331a').fontSize(10).text(item.value, 190, rowY, {
                width: doc.page.width - 232
            });
            rowY += 20;
        });

        doc.y = rowY + 10;
        sections.forEach((section) => {
            if (doc.y > 700) {
                doc.addPage();
                doc.y = 42;
            }

            doc.fillColor('#16331a').fontSize(14).text(section.title, 42, doc.y);
            doc.moveTo(42, doc.y + 18).lineTo(doc.page.width - 42, doc.y + 18).strokeColor('#d8e1d3').stroke();
            doc.y += 28;

            section.fields.forEach((field) => {
                if (doc.y > 760) {
                    doc.addPage();
                    doc.y = 42;
                }

                doc.fillColor('#6f7d68').fontSize(10).text(field.label, 42, doc.y, { width: 160 });
                doc.fillColor('#16331a').fontSize(10).text(field.value, 210, doc.y, {
                    width: doc.page.width - 252
                });
                doc.y += 18;
            });

            doc.y += 14;
        });

        doc.fillColor('#4b5d49').fontSize(9).text(`Lead type: ${formLabel}`, 42, doc.page.height - 56);
        doc.end();
    });
}

async function buildMailArtifacts(payload) {
    return {
        subject: getSubject(payload),
        html: buildHtmlBody(payload),
        text: buildTextBody(payload),
        attachment: await buildPdfAttachment(payload)
    };
}

module.exports = {
    REQUIRED_FIELDS,
    normalizePayload,
    validatePayload,
    buildMailArtifacts
};
