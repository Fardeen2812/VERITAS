const nodemailer = require('nodemailer');
const inbox = 'fardeen.legalaisystem@gmail.com';

module.exports = async function enquiry(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  const fields = {};
  for (const [key, limit] of Object.entries({name: 120, email: 254, firm: 180})) {
    const value = req.body?.[key];
    if (typeof value !== 'string' || !value.trim() || value.length > limit || /[\r\n]/.test(value)) {
      return res.status(400).end();
    }
    fields[key] = value.trim();
  }
  if (!/^[^\s@<>,";]+@[^\s@<>,";]+\.[^\s@<>,";]+$/.test(fields.email)) return res.status(400).end();
  const password = process.env.GMAIL_APP_PASSWORD;
  if (!password) return res.status(503).end();
  const mail = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: {user: inbox, pass: password.replace(/\s/g, '')},
    connectionTimeout: 8000, socketTimeout: 15000
  });
  try {
    await mail.sendMail({
      from: inbox, to: inbox, replyTo: {name: fields.name, address: fields.email},
      subject: 'VERITAS pilot request',
      text: ['Name: ' + fields.name, 'Work email: ' + fields.email, 'Firm: ' + fields.firm].join('\n')
    });
    return res.status(201).end();
  } catch (error) {
    console.error('Pilot email failed', error.code);
    return res.status(502).end();
  }
};
