const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST /api/contact/send → Customer message save karega (with phone verification)
router.post('/send', async (req, res) => {
    try {
        const { full_name, email, phone, message } = req.body;

        if (!full_name || !email || !phone || !message) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        // Indian mobile number format check (starts with 6-9, 10 digits)
        if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit Indian mobile number!"
            });
        }

        // ==========================================
        // REAL VERIFICATION: Phone must be registered in customers table
        // ==========================================
        const [customers] = await db.execute(
            'SELECT customer_id, full_name FROM customers WHERE phone = ? AND is_deleted = FALSE',
            [phone.trim()]
        );

        if (customers.length === 0) {
            return res.status(400).json({
                message: "This mobile number is not registered with Secure Bank. Please use your registered mobile number."
            });
        }

        // Save message
        const [result] = await db.execute(
            `INSERT INTO contact_messages (full_name, email, phone, message)
             VALUES (?, ?, ?, ?)`,
            [full_name.trim(), email.trim(), phone.trim(), message.trim()]
        );

        res.status(201).json({
            message: "Your message has been sent successfully! Our team will contact you soon.",
            message_id: result.insertId
        });

    } catch (error) {
        console.error("Contact Message Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
});

module.exports = router;