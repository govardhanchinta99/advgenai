const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
dotenv.config();

const mailPort = Number(process.env.MAIL_PORT) || 587;
const mailHost = process.env.MAIL_SERVER || "smtp.gmail.com";
const mailSecure = mailPort === 465;

const transporter = nodemailer.createTransport({
    host: mailHost,
    port: mailPort,
    secure: mailSecure,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
        user: process.env.MAIL_USERNAME,
        pass: process.env.MAIL_PASSWORD
    }
});

const getBackendUrl = () => {
    const fallback =
        process.env.NODE_ENV === 'production'
            ? 'https://advgenai.onrender.com'
            : 'http://localhost:3001';
    return (process.env.BACKEND_URL || fallback).replace(/\/+$/, '');
};

const sendVerificationEmail = async (email, name, token) => {
    if (!process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
        throw new Error("Email credentials are not configured.");
    }
    const verifyLink = `${getBackendUrl()}/api/users/verify-email/${token}`;

    await transporter.sendMail({
        from: `"ShopMate" <${process.env.MAIL_USERNAME}>`,
        to: email,
        subject: "Verify your email",
        html: `
            <h2>Welcome ${name}</h2>
            <p>Please verify your email to activate your account.</p>
            <a href="${verifyLink}">Verify Email</a>
        `
    });
};

const sendEmail = async ({ to, subject, text, html }) => {
    if (!process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
        throw new Error("Email credentials are not configured.");
    }
    return transporter.sendMail({
        from: `"ShopMate" <${process.env.MAIL_USERNAME}>`,
        to,
        subject,
        text,
        html
    });
};

module.exports = { sendVerificationEmail, sendEmail };
