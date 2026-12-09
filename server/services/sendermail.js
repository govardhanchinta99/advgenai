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

const sendViaBrevo = async ({ to, subject, text, html }) => {
    const senderEmail = process.env.MAIL_FROM || process.env.MAIL_USERNAME;
    if (!senderEmail) {
        throw new Error("MAIL_USERNAME (or MAIL_FROM) is required as sender email for Brevo.");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "accept": "application/json",
            "api-key": process.env.BREVO_API_KEY,
            "content-type": "application/json"
        },
        body: JSON.stringify({
            sender: { name: "ShopMATE", email: senderEmail },
            to: [{ email: to }],
            subject,
            htmlContent: html,
            ...(text ? { textContent: text } : {})
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Brevo API error (${response.status}): ${errBody}`);
    }
    return response.json();
};

const sendEmail = async ({ to, subject, text, html }) => {
    if (process.env.BREVO_API_KEY) {
        return sendViaBrevo({ to, subject, text, html });
    }

    if (!process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
        throw new Error("Email credentials are not configured. Set BREVO_API_KEY or SMTP credentials.");
    }

    return transporter.sendMail({
        from: `"ShopMate" <${process.env.MAIL_USERNAME}>`,
        to,
        subject,
        text,
        html
    });
};

const sendVerificationEmail = async (email, name, token) => {
    const verifyLink = `${getBackendUrl()}/api/users/verify-email/${token}`;

    return sendEmail({
        to: email,
        subject: "Verify your ShopMATE email",
        text: `Welcome ${name}! Verify your ShopMATE account by visiting: ${verifyLink}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
                <h2 style="color: #0f172a;">Welcome to ShopMATE, ${name}!</h2>
                <p style="color: #475569; line-height: 1.5;">
                    Please verify your email address to activate your account and sign in.
                </p>
                <p style="margin: 24px 0;">
                    <a href="${verifyLink}" style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
                        Verify Email
                    </a>
                </p>
                <p style="color: #94a3b8; font-size: 12px;">
                    Or copy this link into your browser: ${verifyLink}
                </p>
            </div>
        `
    });
};

module.exports = { sendVerificationEmail, sendEmail };
