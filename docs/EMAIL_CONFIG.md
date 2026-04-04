# Email Configuration Guide

## Quick Setup (Testing Email)

The site is currently configured with `mr.anonymous3895@gmail.com` for testing.

### Generate App Password

1. **Go to App Passwords page:**  
   https://myaccount.google.com/apppasswords

2. **Sign in** with `mr.anonymous3895@gmail.com`

3. **Create app password:**
   - Select app: **Mail**
   - Select device: **Other (Custom name)**
   - Enter name: `Exceed Solar Website`
   - Click **Generate**

4. **Copy the 16-character password** (example: `abcd efgh ijkl mnop`)

5. **Update `.env` file:**
   ```bash
   GMAIL_APP_PASSWORD=abcdefghijklmnop  # Remove spaces
   ```

6. **Test the connection:**
   ```bash
   netlify dev
   # Visit http://localhost:8888/contact.html
   # Fill and submit the form
   ```

---

## Switching to Client's Email

When ready to use the client's Gmail account for production:

### Step 1: Update Email in `.env`

```bash
# Change these lines in .env file:
GMAIL_SENDER_EMAIL=client-email@gmail.com
GMAIL_APP_PASSWORD=new-app-password-here
FORM_RECIPIENT_EMAIL=client-email@gmail.com
```

### Step 2: Generate Client's App Password

1. Have the client go to: https://myaccount.google.com/apppasswords
2. They must be signed into their Gmail account
3. **Important:** 2-Step Verification must be enabled first
   - If not enabled: https://myaccount.google.com/signinoptions/two-step-verification
4. Create app password:
   - App: **Mail**
   - Device: **Other** → Name it "Exceed Solar Website"
   - Click **Generate**
5. Copy the 16-character password (remove spaces)
6. Send it to you securely (never via plain email!)

### Step 3: Update Netlify Environment Variables

The `.env` file only works locally. For production on Netlify:

1. Go to: https://app.netlify.com
2. Select your site: **exceed-solar**
3. Go to: **Site configuration** → **Environment variables**
4. Update these variables:
   - `GMAIL_SENDER_EMAIL` = client's email
   - `GMAIL_APP_PASSWORD` = client's app password
   - `FORM_RECIPIENT_EMAIL` = where leads should be sent
5. Click **Save**
6. **Redeploy** the site for changes to take effect

### Step 4: Test in Production

1. Visit: https://exceedsolar.co.in/contact.html
2. Submit a test form
3. Check client's email inbox for the lead email with PDF
4. If not working, check Netlify function logs

---

## Troubleshooting

### "Invalid login: Username and Password not accepted"

**Cause:** App password is incorrect or not generated properly.

**Solution:**
1. Delete the old app password: https://myaccount.google.com/apppasswords
2. Generate a new one (see steps above)
3. Update `.env` and Netlify environment variables
4. Remove ALL spaces from the password

### "Less secure app access" error

**Cause:** Gmail requires 2-Step Verification for app passwords.

**Solution:**
1. Enable 2-Step Verification: https://myaccount.google.com/signinoptions/two-step-verification
2. Wait 10 minutes for changes to propagate
3. Then generate app password

### Emails not arriving

**Check these:**
1. ✅ Verify `FORM_RECIPIENT_EMAIL` is correct
2. ✅ Check spam/junk folder
3. ✅ Verify form submission succeeded (check browser console)
4. ✅ Check Netlify function logs for errors
5. ✅ Test SMTP connection (see Testing section below)

### Form shows "Failed to send email"

**Debug steps:**
1. Open browser DevTools (F12) → Console tab
2. Submit the form
3. Look for error messages (red text)
4. Check Netlify function logs:
   - Go to: Netlify site → **Functions** tab
   - Click on `submit-form`
   - Check recent invocations for errors

---

## Testing SMTP Connection

Create a test script to verify Gmail authentication:

```javascript
// test-email.js
const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_SENDER_EMAIL,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });

    try {
        await transporter.verify();
        console.log('✓ SMTP connection successful!');
        console.log('  Sender:', process.env.GMAIL_SENDER_EMAIL);
        console.log('  Recipient:', process.env.FORM_RECIPIENT_EMAIL);
        
        // Send test email
        await transporter.sendMail({
            from: process.env.GMAIL_SENDER_EMAIL,
            to: process.env.FORM_RECIPIENT_EMAIL,
            subject: 'Test Email - Exceed Solar',
            text: 'This is a test email. If you receive this, email is configured correctly!'
        });
        console.log('✓ Test email sent successfully!');
    } catch (error) {
        console.error('✗ Error:', error.message);
        console.error('  Code:', error.code);
    }
}

testEmail();
```

**Run the test:**
```bash
node test-email.js
```

---

## Security Best Practices

1. ✅ **Never commit `.env`** to git (already in `.gitignore`)
2. ✅ **Use app passwords**, never regular Gmail password
3. ✅ **Rotate passwords** every 6 months
4. ✅ **Limit access** to .env file (only developers)
5. ✅ **Revoke unused** app passwords: https://myaccount.google.com/apppasswords

---

## Alternative Email Services

If Gmail causes issues, consider these alternatives:

### SendGrid (Recommended)
- Free tier: 100 emails/day
- More reliable than Gmail
- Setup guide: https://docs.sendgrid.com/for-developers/sending-email/quickstart-nodejs

### Mailgun
- Free tier: 1,000 emails/month
- Good for transactional emails
- Setup: https://documentation.mailgun.com/en/latest/quickstart-sending.html

### AWS SES
- Very cheap (pay-as-you-go)
- Requires AWS account
- Best for high volume
- Setup: https://docs.aws.amazon.com/ses/

---

## Support

If you need help:
1. Check Netlify function logs first
2. Test locally with `netlify dev`
3. Verify app password is correct
4. Check this guide's troubleshooting section
