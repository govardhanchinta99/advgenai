const jwt = require("jsonwebtoken");
const { getDB } = require("../config/db");

const getFrontendUrl = () => {
    const fallback =
        process.env.NODE_ENV === 'production'
            ? 'https://advgenai-eta.vercel.app'
            : 'http://localhost:5173';
    return (process.env.FRONTEND_URL || fallback).replace(/\/+$/, '');
};

const verifyEmail = async (req, res, next) => {
    const frontendUrl = getFrontendUrl();
    try {
        const { token } = req.params;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const db = getDB();

        await db.collection("users").updateOne(
            { email: decoded.email.toLowerCase()},
            {
                $set: {
                    isVerified: true,
                    verifiedAt: new Date()
                }
            }
        );
        res.redirect(`${frontendUrl}/login?verified=true`);
    } catch (error) {
        res.redirect(`${frontendUrl}/login?error=Invalid%20or%20expired%20verification%20link`);
    }
};

module.exports = verifyEmail;