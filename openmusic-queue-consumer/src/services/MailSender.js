const nodemailer = require('nodemailer');

class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  sendEmail(targetEmail, subject, body, attachments = []) {
    const message = {
      from: process.env.SMTP_USER,
      to: targetEmail,
      subject,
      text: body,
      attachments,
    };

    return this._transporter.sendMail(message);
  }
}

module.exports = MailSender;