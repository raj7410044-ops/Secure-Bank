const db = require('../config/db');

const Customer = {

    // Register new customer
    create: async (customerData) => {
        const {
            full_name,
            account_number,
            email,
            phone,
            password_hash
        } = customerData;

        const sql = `
            INSERT INTO customers
            (full_name, account_number, email, phone, password_hash)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            full_name,
            account_number,
            email,
            phone,
            password_hash
        ]);

        return result;
    },

    // Find customer by email
    findByEmail: async (email) => {
        const [rows] = await db.execute(
            'SELECT * FROM customers WHERE email = ?',
            [email]
        );

        return rows[0];
    },

    // Find customer by account number
    findByAccount: async (account_number) => {
        const [rows] = await db.execute(
            'SELECT * FROM customers WHERE account_number = ?',
            [account_number]
        );

        return rows[0];
    }

};

module.exports = Customer;