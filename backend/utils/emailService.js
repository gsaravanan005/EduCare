import nodemailer from 'nodemailer';

export const sendEmail = async (to, subject, text) => {
  try {
    // Note: For production, you MUST use environment variables for user/pass!
    // e.g: const user = process.env.EMAIL_USER; const pass = process.env.EMAIL_PASS;
    // Here we will log a warning if they are missing so it doesn't crash silently
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
      console.warn(`[Email Service Warning]: Email to '${to}' skipped. EMAIL_USER and EMAIL_PASS environment variables are not set.`);
      console.log(`[simulated email]: To: ${to} | Subject: ${subject} | Body: ${text}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail', // You can change to 'hotmail', 'sendgrid', etc.
      auth: {
        user,
        pass,
      },
    });

    const mailOptions = {
      from: user,
      to,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully: ' + info.response);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
  }
};
