const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Admin Registration
const registerAdmin = async (req, res) => {
    try {
        const { admin_name, email, password } = req.body;

        if (!admin_name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required!"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters!"
            });
        }

        const [existingAdmin] = await db.execute(
            'SELECT admin_id FROM admin_users WHERE email = ?',
            [email]
        );

        if (existingAdmin.length > 0) {
            return res.status(409).json({
                message: "Admin already exists!"
            });
        }

        const password_hash = await bcrypt.hash(password, 10);

        const [result] = await db.execute(
            `INSERT INTO admin_users (admin_name, email, password_hash)
             VALUES (?, ?, ?)`,
            [admin_name, email, password_hash]
        );

        res.status(201).json({
            message: "Admin Registered Successfully!",
            admin_id: result.insertId
        });

    } catch (error) {
        console.error("Admin Registration Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
};

// Admin Login
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required!"
            });
        }

        const [admins] = await db.execute(
            'SELECT * FROM admin_users WHERE email = ?',
            [email]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                message: "Invalid Email or Password!"
            });
        }

        const admin = admins[0];

        const isMatch = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Email or Password!"
            });
        }

        const token = jwt.sign(
            {
                admin_id: admin.admin_id,
                role: "admin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Admin Login Successful!",
            token: token,
            admin: {
                admin_id: admin.admin_id,
                admin_name: admin.admin_name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Admin Login Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
};

// Get All Loan Applications
const getAllLoans = async (req, res) => {
    try {
        const [loans] = await db.execute(`
            SELECT 
                l.loan_id,
                l.customer_id,

                COALESCE(l.applicant_name, c.full_name) AS full_name,
                COALESCE(l.applicant_email, c.email) AS email,
                COALESCE(l.applicant_phone, c.phone) AS phone,
                COALESCE(l.applicant_dob, c.date_of_birth) AS date_of_birth,

                c.account_number,

                l.loan_type,
                l.loan_amount,
                l.interest_rate,
                l.tenure_months,
                l.loan_purpose,
                l.employment_type,
                l.monthly_income,
                l.loan_status,
                l.applied_at,
                l.reviewed_at,
                l.admin_remarks

            FROM loan_applications l

            LEFT JOIN customers c
            ON l.customer_id = c.customer_id

            ORDER BY l.applied_at DESC
        `);
         console.log("TOTAL LOANS FROM DATABASE:", loans.length);
console.log("ALL LOAN IDs:", loans.map(loan => loan.loan_id));
        res.status(200).json({
            message: "All Loan Applications Retrieved Successfully!",
            total_loans: loans.length,
            loans: loans
        });

    } catch (error) {
        console.error("Get All Loans Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};

// Update Loan Status
const updateLoanStatus = async (req, res) => {
    try {
        console.log("LOAN ID RECEIVED:", req.params.loan_id);
        const { loan_id } = req.params;
        const { loan_status, admin_remarks } = req.body;

        if (!loan_id || !Number.isInteger(Number(loan_id)) || Number(loan_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Loan ID!"
            });
        }

        if (!['Approved', 'Rejected'].includes(loan_status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected!"
            });
        }

        const [loans] = await db.execute(
            'SELECT loan_status FROM loan_applications WHERE loan_id = ?',
            [loan_id]
        );

        if (loans.length === 0) {
            return res.status(404).json({
                message: "Loan Application Not Found!"
            });
        }

        if (loans[0].loan_status !== 'Pending') {
            return res.status(400).json({
                message: "Only Pending Loans Can Be Updated!"
            });
        }

        await db.execute(
            `UPDATE loan_applications
             SET loan_status = ?, admin_remarks = ?, reviewed_at = CURRENT_TIMESTAMP
             WHERE loan_id = ?`,
            [loan_status, admin_remarks || null, loan_id]
        );

        res.status(200).json({
            message: `Loan ${loan_status} Successfully!`,
            loan_id: Number(loan_id),
            loan_status: loan_status
        });

    } catch (error) {
        console.error("Update Loan Status Error:", error);
        res.status(500).json({
            message: "Server Error!"
        });
    }
};

module.exports = { registerAdmin, loginAdmin, getAllLoans, updateLoanStatus };