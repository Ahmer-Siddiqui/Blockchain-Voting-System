import nodemailer from 'nodemailer';
import { forgetTemplate, testTemplate } from './templates.js';
import env from '../../config/env.js';

const mode = env('NODE_ENV');
const devEmail = env('DEV_EMAIL');
const devEmailPass = env('DEV_EMAIL_PASSWORD');
const prodEmail = env('PROD_EMAIL', false);
const prodEmailPass = env('PROD_EMAIL_PASSWORD', false);

const sendMail = async (
  subject = 'Test',
  email = 'test@gmail.com',
  data = null,
  template = 'test'
) => {
  try {
    // Environment variables
    let transport;
    if (mode == 'dev') {
      transport = nodemailer.createTransport({
        // host: "sandbox.smtp.mailtrap.io",
        host: 'smtp.gmail.com',
        // port: 2525,
        port: 587,
        secure: true,
        service: 'gmail',
        auth: {
          user: devEmail,
          pass: devEmailPass
        }
      });
    } else {
      transport = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: prodEmail,
          pass: prodEmailPass
        }
      });
    }

    const templateList = {
      test: testTemplate(),
      forget: forgetTemplate(data?.url)
    };

    var mailOptions = {
      from: `Voting System <${mode == 'dev' ? devEmail : prodEmail}>`,
      to: email,
      subject,
      html: templateList[template]
    };

    await transport.sendMail(mailOptions);
    return { status: true, message: 'Email Send Successfully!' };
  } catch (error) {
    console.log(error);
    return { status: false, message: 'Email Sending Failed!' };
  }
};

export default sendMail;
