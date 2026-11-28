const nodemailer = require('nodemailer');
const config = require('../config/env');

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.secure,
  auth: { user: config.smtp.user, pass: config.smtp.password },
});

async function sendAccountEmail({ to, subject, text }) {
  console.log(`sending mail to ${to}`);
  //await transporter.sendMail({ from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`, to, subject, text });
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`,
      to,
      subject,
      text,
    });
    console.log('mail sent', info.messageId, info.response);
  } catch (error) {
    console.error('mail send failed', {
      name: error.name,
      code: error.code,
      command: error.command,
      responseCode: error.responseCode,
      response: error.response,
      message: error.message,
    });
    throw error;
  }
  console.log(`mail sent`)
}

module.exports = { sendAccountEmail };
