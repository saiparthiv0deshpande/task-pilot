const nodemailer = require('nodemailer');
const config = require('../config/env');

// The commented-out block works over SMTP; the active code below it works over HTTPS (Brevo API).
// const transporter = nodemailer.createTransport({
//   host: config.smtp.host,
//   port: config.smtp.port,
//   secure: config.smtp.secure,
//   auth: { user: config.smtp.user, pass: config.smtp.password },
// });
//
// async function sendAccountEmail({ to, subject, text }) {
//   console.log(`sending mail to ${to}`);
//   //await transporter.sendMail({ from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`, to, subject, text });
//   try {
//     const info = await transporter.sendMail({
//       from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`,
//       to,
//       subject,
//       text,
//     });
//     console.log('mail sent', info.messageId, info.response);
//   } catch (error) {
//     console.error('mail send failed', {
//       name: error.name,
//       code: error.code,
//       command: error.command,
//       responseCode: error.responseCode,
//       response: error.response,
//       message: error.message,
//     });
//     throw error;
//   }
//   console.log(`mail sent`)
// }

async function sendAccountEmail({ to, subject, text }) {
  console.log(`sending mail to ${to}`);
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: process.env.SENDER_NAME, email: process.env.SENDER_EMAIL },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.text();
    if (!response.ok) {
      const error = new Error(`Brevo API request failed: ${body}`);
      error.responseCode = response.status;
      error.response = body;
      throw error;
    }
    console.log('mail sent', response.status, body);
    return body;
  } catch (error) {
    console.error('mail send failed', {
      name: error.name,
      code: error.cause?.code,
      responseCode: error.responseCode,
      response: error.response,
      message: error.message,
    });
    throw error;
  }
}

module.exports = { sendAccountEmail };
