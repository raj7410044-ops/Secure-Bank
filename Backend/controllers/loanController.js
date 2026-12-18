const db = require('../config/db');

// Loan Interest Rates
const interestRates = {
    "Personal Loan": 10.5,
    "Home Loan": 8.5,
    "Car Loan": 9,
    "Education Loan": 9.5,
    "Business Loan": 11
};

// Valid Employment Types
const validEmploymentTypes = [
    "Salaried",
    "Self Employed",
    "Business Owner"
];

// Apply for Loan (Protected Route)
const applyLoan = async (req, res) => {
    try {
        const customer_id = req.customer.customer_id;

        const {
            loan_type,
            loan_amount,
            tenure_months,
            loan_purpose,
            employment_type,
            monthly_income
        } = req.body;

        if (
            !loan_type ||
            !loan_amount ||
            !tenure_months ||
            !loan_purpose ||
            !employment_type ||
            !monthly_income
        ) {
            return res.status(400).json({
                message: "All fields are required!"
            });
        }

        if (!interestRates[loan_type]) {
            return res.status(400).json({
                message: "Invalid Loan Type!"
            });
        }

        if (!validEmploymentTypes.includes(employment_type)) {
            return res.status(400).json({
                message: "Invalid Employment Type!"
            });
        }

        const amount = Number(loan_amount);
        const income = Number(monthly_income);
        const tenure = Number(tenure_months);

        if (
            !Number.isFinite(amount) ||
            amount <= 0 ||
            !Number.isFinite(income) ||
            income <= 0 ||
            !Number.isInteger(tenure) ||
            tenure <= 0
        ) {
            return res.status(400).json({
                message: "Invalid loan amount, income or tenure!"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO loan_applications
            (
                customer_id,
                loan_type,
                loan_amount,
                interest_rate,
                tenure_months,
                loan_purpose,
                employment_type,
                monthly_income
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                customer_id,
                loan_type,
                amount,
                interestRates[loan_type],
                tenure,
                loan_purpose.trim(),
                employment_type,
                income
            ]
        );

        res.status(201).json({
            message: "Loan Application Submitted Successfully!",
            loan_id: result.insertId,
            loan_status: "Pending"
        });

    } catch (error) {
        console.error("Apply Loan Error:", error);

        res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};


// Apply for Loan (Public Route - Without Login)
const applyPublicLoan = async (req, res) => {
    try {
        const {
            applicant_name,
            applicant_email,
            applicant_phone,
            applicant_dob,
            loan_type,
            loan_amount,
            tenure_months,
            loan_purpose,
            employment_type,
            monthly_income
        } = req.body;

        if (
            !applicant_name ||
            !applicant_email ||
            !applicant_phone ||
            !applicant_dob ||
            !loan_type ||
            !loan_amount ||
            !tenure_months ||
            !loan_purpose ||
            !employment_type ||
            !monthly_income
        ) {
            return res.status(400).json({
                message: "All fields are required!"
            });
        }

        if (!interestRates[loan_type]) {
            return res.status(400).json({
                message: "Invalid Loan Type!"
            });
        }

        if (!validEmploymentTypes.includes(employment_type)) {
            return res.status(400).json({
                message: "Invalid Employment Type!"
            });
        }

        const amount = Number(loan_amount);
        const income = Number(monthly_income);
        const tenure = Number(tenure_months);

        if (
            !Number.isFinite(amount) ||
            amount <= 0 ||
            !Number.isFinite(income) ||
            income <= 0 ||
            !Number.isInteger(tenure) ||
            tenure <= 0
        ) {
            return res.status(400).json({
                message: "Invalid loan amount, income or tenure!"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO loan_applications
            (
                customer_id,
                applicant_name,
                applicant_email,
                applicant_phone,
                applicant_dob,
                loan_type,
                loan_amount,
                interest_rate,
                tenure_months,
                loan_purpose,
                employment_type,
                monthly_income
            )
            VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                applicant_name.trim(),
                applicant_email.trim(),
                applicant_phone.trim(),
                applicant_dob,
                loan_type,
                amount,
                interestRates[loan_type],
                tenure,
                loan_purpose.trim(),
                employment_type,
                income
            ]
        );

        res.status(201).json({
            message: "Loan Application Submitted Successfully!",
            loan_id: result.insertId,
            loan_status: "Pending"
        });

    } catch (error) {
        console.error("Public Loan Application Error:", error);

        res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};


// Get My Loans (Protected Route)
const getMyLoans = async (req, res) => {
    try {
        const customer_id = req.customer.customer_id;

        const [loans] = await db.execute(
            `SELECT
                loan_id,
                loan_type,
                loan_amount,
                interest_rate,
                tenure_months,
                loan_purpose,
                loan_status,
                applied_at,
                reviewed_at,
                admin_remarks
            FROM loan_applications
            WHERE customer_id = ?
            ORDER BY applied_at DESC`,
            [customer_id]
        );

        res.status(200).json({
            message: "My Loan Applications Retrieved Successfully!",
            total_loans: loans.length,
            loans
        });

    } catch (error) {
        console.error("Get My Loans Error:", error);

        res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};


// Export Controllers
module.exports = {
    applyLoan,
    getMyLoans,
    applyPublicLoan
};