const db = require('../config/db');

// GET ALL TRANSACTIONS
const getAllTransactions = async (req, res) => {
    try {
        const sql = `
            SELECT
                t.transaction_id,
                t.transaction_type,
                t.amount,
                t.description,
                t.transaction_status,
                t.reference_number,
                t.created_at,

                sender.account_number AS from_account,
                COALESCE(t.sender_name, senderCustomer.full_name) AS sender_name,
                t.sender_phone AS sender_phone,

                receiver.account_number AS to_account,
                receiverCustomer.full_name AS receiver_name

            FROM transactions t

            LEFT JOIN accounts sender
                ON t.from_account_id = sender.account_id

            LEFT JOIN customers senderCustomer
                ON sender.customer_id = senderCustomer.customer_id

            LEFT JOIN accounts receiver
                ON t.to_account_id = receiver.account_id

            LEFT JOIN customers receiverCustomer
                ON receiver.customer_id = receiverCustomer.customer_id

            ORDER BY t.created_at DESC
        `;

        const [transactions] = await db.execute(sql);

        return res.status(200).json({
            message: "All Transactions Retrieved Successfully!",
            total_transactions: transactions.length,
            transactions
        });

    } catch (error) {
        console.error("Get All Transactions Error:", error);

        return res.status(500).json({
            message: "Unable To Retrieve Transactions!"
        });
    }
};


// GET CUSTOMER TRANSACTION HISTORY
const getCustomerTransactions = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (
            !customer_id ||
            !Number.isInteger(Number(customer_id)) ||
            Number(customer_id) <= 0
        ) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const sql = `
    SELECT
        t.transaction_id,
        t.transaction_type,
        t.amount,
        t.description,
        t.transaction_status,
        t.reference_number,
        t.created_at,

        sender.account_number AS from_account,
        COALESCE(t.sender_name, senderCustomer.full_name) AS sender_name,
        t.sender_phone AS sender_phone,

        receiver.account_number AS to_account,
        receiverCustomer.full_name AS receiver_name

    FROM transactions t

    LEFT JOIN accounts sender
        ON t.from_account_id = sender.account_id

    LEFT JOIN customers senderCustomer
        ON sender.customer_id = senderCustomer.customer_id

    LEFT JOIN accounts receiver
        ON t.to_account_id = receiver.account_id

    LEFT JOIN customers receiverCustomer
        ON receiver.customer_id = receiverCustomer.customer_id

    WHERE sender.customer_id = ?
       OR receiver.customer_id = ?

    ORDER BY t.created_at DESC
`;
        const [transactions] = await db.execute(sql, [
            customer_id,
            customer_id
        ]);

        return res.status(200).json({
            message: "Customer Transaction History Retrieved Successfully!",
            customer_id: Number(customer_id),
            total_transactions: transactions.length,
            transactions
        });

    } catch (error) {
        console.error("Customer Transaction History Error:", error);

        return res.status(500).json({
            message: "Unable To Retrieve Customer Transactions!"
        });
    }
};


module.exports = {
    getAllTransactions,
    getCustomerTransactions
};