const db = require('../config/db');

// GET LOGGED-IN CUSTOMER ACCOUNT
const getMyAccount = async (req, res) => {
    try {
        const customerId = req.customer.customer_id;

        const sql = `
            SELECT
                account_id,
                customer_id,
                account_number,
                account_type,
                balance,
                account_status,
                created_at
            FROM accounts
            WHERE customer_id = ?
        `;

        const [rows] = await db.execute(sql, [customerId]);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Account not found'
            });
        }

        return res.status(200).json({
            message: 'Account Details Retrieved Successfully!',
            accounts: rows
        });

    } catch (error) {
        console.error('Accounts Error:', error.message);

        return res.status(500).json({
            message: 'Unable to retrieve account details'
        });
    }
};

module.exports = { getMyAccount };