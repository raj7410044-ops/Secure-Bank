const db = require('../config/db');

const getAdminDashboard = async (req, res) => {
    try {

        const [customers] = await db.execute(
            'SELECT COUNT(*) AS total_customers FROM customers'
        );

        const [accounts] = await db.execute(
            'SELECT COUNT(*) AS total_accounts FROM customers'
        );

        const [loans] = await db.execute(`
            SELECT
                COUNT(*) AS total_loans,
                SUM(loan_status = 'Pending') AS pending_loans,
                SUM(loan_status = 'Approved') AS approved_loans,
                SUM(loan_status = 'Rejected') AS rejected_loans
            FROM loan_applications
        `);

        const [balance] = await db.execute(
            'SELECT COALESCE(SUM(balance), 0) AS total_bank_balance FROM customers'
        );

        res.status(200).json({
            message: "Admin Dashboard Data Retrieved Successfully!",

            dashboard: {
                total_customers: customers[0].total_customers,
                total_accounts: accounts[0].total_accounts,
                total_loans: loans[0].total_loans,
                pending_loans: loans[0].pending_loans || 0,
                approved_loans: loans[0].approved_loans || 0,
                rejected_loans: loans[0].rejected_loans || 0,
                total_bank_balance: balance[0].total_bank_balance
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};

module.exports = { getAdminDashboard };