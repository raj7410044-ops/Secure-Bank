const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST /api/ai/chat
router.post('/chat', async (req, res) => {
    try {
        const { message, account_number } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ reply: "Please type a message." });
        }

        const msg = message.toLowerCase().trim();
        let reply = "";

        // 1. GREETINGS
        if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey") || msg.includes("namaste")) {
            reply = "Hello! 👋 Welcome to Secure Bank AI Assistant. Aap mujhse balance, transactions, loans, transfer ya account ke baare mein kuch bhi pooch sakte ho.";
        }

        // 2. BALANCE CHECK
        else if (msg.includes("balance") || msg.includes("paisa") || msg.includes("money") || msg.includes("kitna")) {
            if (account_number) {
                const [rows] = await db.execute(
                    `SELECT balance, account_number FROM accounts 
                     WHERE account_number = ? AND account_status = 'Active'`,
                    [account_number]
                );
                if (rows.length > 0) {
                    reply = `💰 Aapka current balance ₹${Number(rows[0].balance).toLocaleString('en-IN')} hai (Account: ${rows[0].account_number}).`;
                } else {
                    reply = "❌ Is account number se koi active account nahi mila. Please account number check karo.";
                }
            } else {
                reply = "Balance check karne ke liye pehle apna Account Number provide karo.";
            }
        }

        // 3. TRANSACTION HISTORY
        else if (msg.includes("transaction") || msg.includes("history") || msg.includes("statement") || msg.includes("last")) {
            if (account_number) {
                const [rows] = await db.execute(
                    `SELECT t.transaction_type, t.amount, t.created_at
                     FROM transactions t
                     JOIN accounts a ON (t.from_account_id = a.account_id OR t.to_account_id = a.account_id)
                     WHERE a.account_number = ?
                     ORDER BY t.created_at DESC LIMIT 5`,
                    [account_number]
                );
                if (rows.length > 0) {
                    reply = "📊 Aapke last 5 transactions:\n" + rows.map(r =>
                        `• ${r.transaction_type}: ₹${Number(r.amount).toLocaleString('en-IN')} (${new Date(r.created_at).toLocaleDateString('en-IN')})`
                    ).join("\n");
                } else {
                    reply = "Abhi tak koi transaction nahi hua hai.";
                }
            } else {
                reply = "Transaction history dekhne ke liye apna Account Number provide karo.";
            }
        }

        // 4. LOAN INFO
        else if (msg.includes("loan")) {
            reply = "🏦 Hum 5 types ke loans provide karte hain:\n• Home Loan — 8.5% onwards (Up to ₹5 Cr)\n• Personal Loan — 10.5% onwards (Up to ₹25 Lakhs)\n• Car Loan — 9% onwards (Up to ₹50 Lakhs)\n• Education Loan — 9.5% onwards (Up to ₹50 Lakhs)\n• Business Loan — 11% onwards (Up to ₹1 Cr)\n\nHome page ke Loan section se apply kar sakte ho!";
        }

        // 5. MONEY TRANSFER
        else if (msg.includes("transfer") || msg.includes("send money") || msg.includes("bhejo")) {
            reply = "💸 Money Transfer karne ke liye Home page pe 'Transfer Money' section kholo. Sender account, receiver account aur amount daal ke instant transfer karo!";
        }

        // 6. SUBSCRIPTION / PREMIUM
        else if (msg.includes("subscription") || msg.includes("premium") || msg.includes("plan")) {
            reply = "⭐ Humare 3 Premium Plans hain:\n• Silver — ₹99/month\n• Gold — ₹299/month (Most Popular)\n• Premium — ₹599/month\n\nHome page pe Subscribe karke premium benefits unlock karo!";
        }

        // 7. SUPPORT
        else if (msg.includes("support") || msg.includes("help") || msg.includes("contact") || msg.includes("problem") || msg.includes("issue")) {
            reply = "📞 Hamari support team 24/7 available hai:\n• Toll-Free: 1800-123-4567\n• Email: support@securebank.com\n• Address: Secure Bank Tower, Mumbai";
        }

        // 8. SECURITY
        else if (msg.includes("secure") || msg.includes("safe") || msg.includes("fraud") || msg.includes("hack")) {
            reply = "🔒 Secure Bank 256-bit SSL encryption, AI fraud detection, biometric login aur real-time alerts use karta hai. Aapka paisa 100% safe hai.";
        }

        // 9. OPEN ACCOUNT
        else if ((msg.includes("open") && msg.includes("account")) || msg.includes("new account")) {
            reply = "📝 Naya account kholne ke liye Home page pe 'Open Account' button dabao aur form fill karo. Process sirf 2 minute ka hai!";
        }

        // 10. ACCOUNT DETAILS
        else if (msg.includes("account") && (msg.includes("detail") || msg.includes("info"))) {
            if (account_number) {
                const [rows] = await db.execute(
                    `SELECT full_name, email, phone, account_type, balance FROM customers WHERE account_number = ?`,
                    [account_number]
                );
                if (rows.length > 0) {
                    const c = rows[0];
                    reply = `👤 Account Details:\n• Name: ${c.full_name}\n• Email: ${c.email}\n• Phone: ${c.phone}\n• Type: ${c.account_type}\n• Balance: ₹${Number(c.balance).toLocaleString('en-IN')}`;
                } else {
                    reply = "❌ Account nahi mila. Account number check karo.";
                }
            } else {
                reply = "Account details ke liye apna Account Number provide karo.";
            }
        }

        // 11. DEFAULT / FALLBACK
        else {
            reply = "🤖 Sorry, mujhe yeh samajh nahi aaya. Aap yeh try kar sakte ho:\n• 'balance check karo'\n• 'last transactions'\n• 'loan information'\n• 'money transfer kaise kare'\n• 'support contact'";
        }

        return res.status(200).json({ reply });

    } catch (error) {
        console.error("AI Chat Error:", error.message);
        return res.status(500).json({ reply: "Sorry, server mein kuch problem hai. Please try again." });
    }
});

module.exports = router;