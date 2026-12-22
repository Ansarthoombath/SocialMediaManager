const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const sendResetEmail = async (email, resetLink) => {
  await transporter.sendMail({
    to: email,
    subject: "Password Reset",
    text: `Click here to reset your password: ${resetLink}`,
  });
};

module.exports = { sendResetEmail };