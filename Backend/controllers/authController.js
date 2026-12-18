const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Generate unique 8-digit account number
const generateAccountNumber = async () => {
    for (let i = 0; i < 10; i++) {
        const accountNumber = String(
            crypto.randomInt(10000000, 100000000)
        );

        const [rows] = await db.execute(
            'SELECT customer_id FROM customers WHERE account_number = ?',
            [accountNumber]
        );

        if (rows.length === 0) {
            return accountNumber;
        }
    }

    throw new Error('Unable to generate account number');
};

// REGISTER NEW CUSTOMER
const register = async (req, res) => {
    try {
        console.log("REGISTRATION DATA:", req.body);
        const {
            full_name,
            date_of_birth,
            gender,
            phone,
            email,
            full_address,
            city,
            state,
            pin_code,
            account_type,
            initial_deposit,
            nominee_name,
            password,
            confirm_password
        } = req.body;

        // Required field validation
        if (
            !full_name || !date_of_birth || !gender ||
            !phone || !email || !full_address ||
            !city || !state || !pin_code ||
            !account_type || initial_deposit === undefined ||
            !nominee_name || !password || !confirm_password
        ) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        // Password validation
        if (password !== confirm_password) {
            return res.status(400).json({
                message: 'Passwords do not match'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        // Deposit validation
        const deposit = Number(initial_deposit);

        if (!Number.isFinite(deposit) || deposit < 0 || deposit > 999999999999.99) {
            return res.status(400).json({
                message: 'Invalid initial deposit amount'
            });
        }

        // Account type validation
        if (!['Savings', 'Current'].includes(account_type)) {
            return res.status(400).json({
                message: 'Invalid account type'
            });
        }

        // Check existing email
        const [existing] = await db.execute(
            'SELECT customer_id FROM customers WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Generate account number
        const accountNumber = await generateAccountNumber();

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save complete customer details
        const sql = `
            INSERT INTO customers (
                full_name,
                date_of_birth,
                gender,
                account_number,
                email,
                phone,
                full_address,
                city,
                state,
                pin_code,
                account_type,
                initial_deposit,
                nominee_name,
                password_hash,
                balance
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await db.execute(sql, [
            full_name,
            date_of_birth,
            gender,
            accountNumber,
            email,
            phone,
            full_address,
            city,
            state,
            pin_code,
            account_type,
            deposit,
            nominee_name,
            hashedPassword,
            deposit
        ]);

        // ==========================================
        // Sync entry in accounts table
        // ==========================================
        const [customerRows] = await db.execute(
            'SELECT customer_id FROM customers WHERE account_number = ?',
            [accountNumber]
        );

        const customerId = customerRows[0].customer_id;

        await db.execute(
            `INSERT INTO accounts
            (customer_id, account_number, account_type, balance, account_status)
            VALUES (?, ?, ?, ?, 'Active')`,
            [customerId, accountNumber, account_type, deposit]
        );

        return res.status(201).json({
            message: 'Account Created Successfully!',
            account_number: accountNumber
        });

    } catch (error) {
        console.error('Registration Error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email or account number already exists'
            });
        }

        return res.status(500).json({
            message: 'Registration Failed'
        });
    }
};


// CUSTOMER LOGIN
const login = async (req, res) => {
    try {
        const { account_number, password } = req.body;

        if (!account_number || !password) {
            return res.status(400).json({
                message: 'Account Number and Password are required'
            });
        }

        const sql = `
            SELECT * FROM customers
            WHERE account_number = ?
        `;

        const [rows] = await db.execute(sql, [account_number]);

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid Account Number or Password'
            });
        }

        const customer = rows[0];

        const isMatch = await bcrypt.compare(
            password,
            customer.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid Account Number or Password'
            });
        }

        const token = jwt.sign(
            {
                customer_id: customer.customer_id,
                account_number: customer.account_number
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        return res.status(200).json({
            message: 'Login Successful!',
            token: token,
            customer: {
                customer_id: customer.customer_id,
                full_name: customer.full_name,
                account_number: customer.account_number,
                email: customer.email,
                phone: customer.phone
            }
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        return res.status(500).json({
            message: 'Login Failed'
        });
    }
};


// CUSTOMER DASHBOARD
const getDashboard = async (req, res) => {
    try {
        const customerId = req.customer.customer_id;

        const sql = `
            SELECT
                customer_id,
                full_name,
                date_of_birth,
                gender,
                account_number,
                email,
                phone,
                full_address,
                city,
                state,
                pin_code,
                account_type,
                initial_deposit,
                nominee_name,
                balance,
                created_at
            FROM customers
            WHERE customer_id = ?
        `;

        const [rows] = await db.execute(sql, [customerId]);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Customer not found'
            });
        }

        return res.status(200).json({
            message: 'Dashboard Data Retrieved Successfully!',
            customer: rows[0]
        });

    } catch (error) {
        console.error('Dashboard Error:', error.message);

        return res.status(500).json({
            message: 'Unable to load Dashboard'
        });
    }
};

// CUSTOMER LOGOUT
const logout = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader.split(' ')[1];

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const expiresAt = req.customer.exp;

        await db.execute(
            `INSERT INTO token_blacklist (token_hash, expires_at)
             VALUES (?, FROM_UNIXTIME(?))`,
            [tokenHash, expiresAt]
        );

        return res.status(200).json({
            message: 'Logout Successful!'
        });

    } catch (error) {
        console.error('Logout Error:', error.message);

        return res.status(500).json({
            message: 'Logout Failed'
        });
    }
};
console.log("AUTH CONTROLLER LOADED - LOGOUT:", typeof logout);


module.exports = {
    register,
    login,
    getDashboard,
    logout
};