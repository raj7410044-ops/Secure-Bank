const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Public Subscription
router.post('/subscribe', async (req, res) => {
    try {
        const {
            full_name,
            email,
            phone,
            account_number,
            payment_method,
            plan_name,
            price
        } = req.body;

        if (!full_name || !email || !phone || !payment_method || !plan_name || !price) {
            return res.status(400).json({ message: "All required fields must be filled!" });
        }

        const allowedPlans = {
            "Silver Membership": 99,
            "Gold Membership": 299,
            "Premium Membership": 599
        };

        if (!allowedPlans[plan_name] || allowedPlans[plan_name] !== Number(price)) {
            return res.status(400).json({ message: "Invalid Plan Selected!" });
        }

        const [result] = await db.execute(
            `INSERT INTO subscriptions
            (full_name, email, phone, account_number, payment_method, plan_name, price, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Active')`,
            [
                full_name.trim(),
                email.trim(),
                phone.trim(),
                account_number ? account_number.trim() : null,
                payment_method,
                plan_name,
                price
            ]
        );

        res.status(201).json({
            message: "Subscription Successful!",
            subscription_id: result.insertId
        });

    } catch (error) {
        console.error("Subscription Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
});

module.exports = router;