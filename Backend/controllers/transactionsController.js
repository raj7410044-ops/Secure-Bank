const db = require('../config/db');
const crypto = require('crypto');

// Generate unique transaction reference
const generateReference = () => {
    return 'TXN' + Date.now() + crypto.randomBytes(4).toString('hex').toUpperCase();
};

// Validate transaction amount
const validateAmount = (amount) => {
    const value = Number(amount);
    return Number.isFinite(value) && value > 0 && Math.round(value * 100) === value * 100;
};

// Helper: Sync customer balance from accounts table
const syncCustomerBalance = async (connection, accountId) => {
    await connection.execute(
        `UPDATE customers c
         JOIN accounts a ON c.customer_id = a.customer_id
         SET c.balance = a.balance
         WHERE a.account_id = ?`,
        [accountId]
    );
};

// DEPOSIT MONEY
const depositMoney = async (req, res) => {
    let connection;

    try {
        const customerId = req.customer.customer_id;
        const { account_id, amount } = req.body;

        if (!account_id || !validateAmount(amount)) {
            return res.status(400).json({ message: 'Valid account ID and amount are required' });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [accounts] = await connection.execute(
            'SELECT account_id FROM accounts WHERE account_id = ? AND customer_id = ? AND account_status = ? FOR UPDATE',
            [account_id, customerId, 'Active']
        );

        if (accounts.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Active account not found' });
        }

        const reference = generateReference();

        await connection.execute(
            'UPDATE accounts SET balance = balance + ? WHERE account_id = ?',
            [Number(amount), account_id]
        );

        await syncCustomerBalance(connection, account_id);

        await connection.execute(
            `INSERT INTO transactions
            (to_account_id, transaction_type, amount, description, reference_number)
            VALUES (?, 'Deposit', ?, 'Money Deposit', ?)`,
            [account_id, Number(amount), reference]
        );

        await connection.commit();

        return res.status(200).json({
            message: 'Deposit Successful!',
            reference_number: reference
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Deposit Error:', error.message);
        return res.status(500).json({ message: 'Deposit failed' });
    } finally {
        if (connection) connection.release();
    }
};

// WITHDRAW MONEY
const withdrawMoney = async (req, res) => {
    let connection;

    try {
        const customerId = req.customer.customer_id;
        const { account_id, amount } = req.body;

        if (!account_id || !validateAmount(amount)) {
            return res.status(400).json({ message: 'Valid account ID and amount are required' });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [accounts] = await connection.execute(
            'SELECT balance FROM accounts WHERE account_id = ? AND customer_id = ? AND account_status = ? FOR UPDATE',
            [account_id, customerId, 'Active']
        );

        if (accounts.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Active account not found' });
        }

        if (Number(accounts[0].balance) < Number(amount)) {
            await connection.rollback();
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        const reference = generateReference();

        await connection.execute(
            'UPDATE accounts SET balance = balance - ? WHERE account_id = ?',
            [Number(amount), account_id]
        );

        await syncCustomerBalance(connection, account_id);

        await connection.execute(
            `INSERT INTO transactions
            (from_account_id, transaction_type, amount, description, reference_number)
            VALUES (?, 'Withdrawal', ?, 'Money Withdrawal', ?)`,
            [account_id, Number(amount), reference]
        );

        await connection.commit();

        return res.status(200).json({
            message: 'Withdrawal Successful!',
            reference_number: reference
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Withdrawal Error:', error.message);
        return res.status(500).json({ message: 'Withdrawal failed' });
    } finally {
        if (connection) connection.release();
    }
};

// TRANSFER MONEY (Protected - Logged in Customer)
const transferMoney = async (req, res) => {
    let connection;

    try {
        const customerId = req.customer.customer_id;
        const { from_account_id, to_account_number, amount } = req.body;

        if (!from_account_id || !to_account_number || !validateAmount(amount)) {
            return res.status(400).json({ message: 'Sender account, receiver account number and valid amount are required' });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [senders] = await connection.execute(
            'SELECT account_id, balance FROM accounts WHERE account_id = ? AND customer_id = ? AND account_status = ?',
            [from_account_id, customerId, 'Active']
        );

        if (senders.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Sender account not found' });
        }

        const [receivers] = await connection.execute(
            'SELECT account_id FROM accounts WHERE account_number = ? AND account_status = ?',
            [to_account_number, 'Active']
        );

        if (receivers.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Receiver account not found' });
        }

        const senderId = senders[0].account_id;
        const receiverId = receivers[0].account_id;

        if (senderId === receiverId) {
            await connection.rollback();
            return res.status(400).json({ message: 'Cannot transfer to the same account' });
        }

        const firstId = Math.min(senderId, receiverId);
        const secondId = Math.max(senderId, receiverId);

        const [lockedAccounts] = await connection.execute(
            'SELECT account_id, balance FROM accounts WHERE account_id IN (?, ?) ORDER BY account_id FOR UPDATE',
            [firstId, secondId]
        );

        const sender = lockedAccounts.find(a => a.account_id === senderId);
        const receiver = lockedAccounts.find(a => a.account_id === receiverId);

        if (!sender || !receiver) {
            await connection.rollback();
            return res.status(404).json({ message: 'Account not found' });
        }

        if (Number(sender.balance) < Number(amount)) {
            await connection.rollback();
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        const reference = generateReference();

        await connection.execute(
            'UPDATE accounts SET balance = balance - ? WHERE account_id = ?',
            [Number(amount), senderId]
        );

        await connection.execute(
            'UPDATE accounts SET balance = balance + ? WHERE account_id = ?',
            [Number(amount), receiverId]
        );

        // Sync customers table for both sender and receiver
        await syncCustomerBalance(connection, senderId);
        await syncCustomerBalance(connection, receiverId);

        await connection.execute(
            `INSERT INTO transactions
            (from_account_id, to_account_id, transaction_type, amount, description, reference_number)
            VALUES (?, ?, 'Transfer', ?, 'Money Transfer', ?)`,
            [senderId, receiverId, Number(amount), reference]
        );

        await connection.commit();

        return res.status(200).json({
            message: 'Money Transfer Successful!',
            reference_number: reference
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Transfer Error:', error.message);
        return res.status(500).json({ message: 'Money transfer failed' });
    } finally {
        if (connection) connection.release();
    }
};

// ===================================================
// PUBLIC TRANSFER MONEY (Without Login - Form Page)
// ===================================================
const publicTransferMoney = async (req, res) => {
    let connection;

    try {
        const {
            from_account_number,
            to_account_number,
            amount,
            sender_name,
            sender_phone,
            remarks
        } = req.body;

        if (!from_account_number || !to_account_number || !validateAmount(amount) || !sender_name || !sender_phone) {
            return res.status(400).json({ message: 'All required fields must be filled with valid details!' });
        }

        if (!/^[0-9]{10}$/.test(sender_phone.trim())) {
            return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number!' });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Sender lookup
        const [senders] = await connection.execute(
            'SELECT account_id, balance, account_status FROM accounts WHERE account_number = ?',
            [from_account_number.trim()]
        );

        if (senders.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Sender account number not found!' });
        }

        if (senders[0].account_status !== 'Active') {
            await connection.rollback();
            return res.status(400).json({ message: 'Sender account is not active!' });
        }

        // Receiver lookup
        const [receivers] = await connection.execute(
            'SELECT account_id, account_status FROM accounts WHERE account_number = ?',
            [to_account_number.trim()]
        );

        if (receivers.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Receiver account number not found!' });
        }

        if (receivers[0].account_status !== 'Active') {
            await connection.rollback();
            return res.status(400).json({ message: 'Receiver account is not active!' });
        }

        const senderId = senders[0].account_id;
        const receiverId = receivers[0].account_id;

        if (senderId === receiverId) {
            await connection.rollback();
            return res.status(400).json({ message: 'Cannot transfer to the same account!' });
        }

        const firstId = Math.min(senderId, receiverId);
        const secondId = Math.max(senderId, receiverId);

        const [lockedAccounts] = await connection.execute(
            'SELECT account_id, balance FROM accounts WHERE account_id IN (?, ?) ORDER BY account_id FOR UPDATE',
            [firstId, secondId]
        );

        const sender = lockedAccounts.find(a => a.account_id === senderId);

        if (!sender || Number(sender.balance) < Number(amount)) {
            await connection.rollback();
            return res.status(400).json({ message: 'Insufficient balance in sender account!' });
        }

        const reference = generateReference();

        // Debit sender
        await connection.execute(
            'UPDATE accounts SET balance = balance - ? WHERE account_id = ?',
            [Number(amount), senderId]
        );

        // Credit receiver
        await connection.execute(
            'UPDATE accounts SET balance = balance + ? WHERE account_id = ?',
            [Number(amount), receiverId]
        );

        // Sync customers table for both sender and receiver
        await syncCustomerBalance(connection, senderId);
        await syncCustomerBalance(connection, receiverId);

        // Insert transaction record
        await connection.execute(
            `INSERT INTO transactions
            (from_account_id, to_account_id, transaction_type, amount, description,
             sender_name, sender_phone, reference_number)
            VALUES (?, ?, 'Transfer', ?, ?, ?, ?, ?)`,
            [
                senderId,
                receiverId,
                Number(amount),
                remarks ? remarks.trim() : 'Money Transfer',
                sender_name.trim(),
                sender_phone.trim(),
                reference
            ]
        );

        await connection.commit();

        return res.status(201).json({
            message: 'Money Transferred Successfully!',
            reference_number: reference,
            amount: Number(amount)
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Public Transfer Error:', error.message);
        return res.status(500).json({ message: 'Money transfer failed', error: error.message });
    } finally {
        if (connection) connection.release();
    }
};

// GET TRANSACTION HISTORY
const getTransactionHistory = async (req, res) => {
    try {
        const customerId = req.customer.customer_id;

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
                receiver.account_number AS to_account
            FROM transactions t
            LEFT JOIN accounts sender
                ON t.from_account_id = sender.account_id
            LEFT JOIN accounts receiver
                ON t.to_account_id = receiver.account_id
            WHERE sender.customer_id = ? OR receiver.customer_id = ?
            ORDER BY t.created_at DESC
        `;

        const [rows] = await db.execute(sql, [customerId, customerId]);

        return res.status(200).json({
            message: 'Transaction History Retrieved Successfully!',
            transactions: rows
        });

    } catch (error) {
        console.error('Transaction History Error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve transaction history' });
    }
};

module.exports = {
    depositMoney,
    withdrawMoney,
    transferMoney,
    getTransactionHistory,
    publicTransferMoney
};