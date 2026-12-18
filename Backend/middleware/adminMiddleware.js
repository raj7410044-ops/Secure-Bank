const jwt = require('jsonwebtoken');
const db = require('../config/db');

const adminMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: "Admin Access Denied! Token Required."
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== 'admin' || !decoded.admin_id) {
            return res.status(403).json({
                message: "Access Denied! Admin Only."
            });
        }

        const [admins] = await db.execute(
            'SELECT admin_id FROM admin_users WHERE admin_id = ?',
            [decoded.admin_id]
        );

        if (admins.length === 0) {
            return res.status(403).json({
                message: "Admin Account Not Found!"
            });
        }

        req.admin = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or Expired Admin Token!"
        });
    }
};

module.exports = adminMiddleware;