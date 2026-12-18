const jwt = require('jsonwebtoken');
const db = require('../config/db');
const crypto = require('crypto');

const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access Denied. No Token Provided.'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Generate token hash
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Check whether token is blacklisted
        const [rows] = await db.execute(
            'SELECT id FROM token_blacklist WHERE token_hash = ?',
            [tokenHash]
        );
        console.log("BLACKLIST MATCHES:", rows.length);
        console.log("TOKEN HASH:", tokenHash);

        if (rows.length > 0) {
            return res.status(401).json({
                message: 'Token has been logged out. Please login again.'
            });
        }

        req.customer = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or Expired Token'
        });
    }
};

module.exports = verifyToken;