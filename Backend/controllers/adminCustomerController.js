const db = require('../config/db');

// Get All Customers
const getAllCustomers = async (req, res) => {
    try {
        const [customers] = await db.execute(`
            SELECT
                c.customer_id,
                c.full_name,
                c.account_number,
                c.email,
                c.phone,
                c.account_type,
                COALESCE(a.balance, c.balance) AS balance,
                c.account_status,
                c.is_deleted,
                c.created_at
            FROM customers c
            LEFT JOIN accounts a
                ON c.customer_id = a.customer_id
            WHERE c.is_deleted = FALSE
            ORDER BY c.customer_id DESC
        `);

        res.status(200).json({
            message: "All Customers Retrieved Successfully!",
            total_customers: customers.length,
            customers: customers
        });
    } catch (error) {
        console.error("Get All Customers Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
};


// Get Customer Details
const getCustomerById = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (!customer_id || !Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const [customers] = await db.execute(
            `SELECT
                customer_id,
                full_name,
                account_number,
                email,
                phone,
                date_of_birth,
                gender,
                full_address,
                city,
                state,
                pin_code,
                account_type,
                balance,
                account_status,
                nominee_name,
                created_at
             FROM customers
             WHERE customer_id = ?`,
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        res.status(200).json({
            message: "Customer Details Retrieved Successfully!",
            customer: customers[0]
        });

    } catch (error) {
        console.error("Get Customer Details Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};


// Search Customer by Account Number
const searchCustomerByAccountNumber = async (req, res) => {
    try {
        const { account_number } = req.params;

        if (!account_number || !/^\d{8,20}$/.test(account_number)) {
            return res.status(400).json({
                message: "Invalid Account Number!"
            });
        }

        const [customers] = await db.execute(
            `SELECT
                customer_id,
                full_name,
                account_number,
                email,
                phone,
                account_type,
                balance,
                created_at
             FROM customers
             WHERE account_number = ?`,
            [account_number]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        res.status(200).json({
            message: "Customer Found Successfully!",
            customer: customers[0]
        });

    } catch (error) {
        console.error("Search Customer Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};


// Update Customer Details
const updateCustomerDetails = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (!customer_id || !Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const allowedFields = [
            'full_name',
            'email',
            'phone',
            'full_address',
            'city',
            'state',
            'pin_code'
        ];

        const updates = [];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                if (typeof req.body[field] !== 'string' || !req.body[field].trim()) {
                    return res.status(400).json({
                        message: `Invalid ${field}!`
                    });
                }

                updates.push({
                    field,
                    value: req.body[field].trim()
                });
            }
        }

        if (updates.length === 0) {
            return res.status(400).json({
                message: "At Least One Field Is Required!"
            });
        }

        const [existingCustomer] = await db.execute(
            'SELECT customer_id FROM customers WHERE customer_id = ?',
            [customer_id]
        );

        if (existingCustomer.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        const setClause = updates.map(item => `${item.field} = ?`).join(', ');
        const values = updates.map(item => item.value);

        await db.execute(
            `UPDATE customers SET ${setClause} WHERE customer_id = ?`,
            [...values, customer_id]
        );

        res.status(200).json({
            message: "Customer Details Updated Successfully!"
        });

    } catch (error) {
        console.error("Update Customer Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};


// Deactivate Customer Account
const deactivateCustomer = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (!customer_id || !Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const [customers] = await db.execute(
            'SELECT customer_id, account_status FROM customers WHERE customer_id = ?',
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        if (customers[0].account_status === 'Inactive') {
            return res.status(400).json({
                message: "Customer Account Is Already Inactive!"
            });
        }

        await db.execute(
            "UPDATE customers SET account_status = 'Inactive' WHERE customer_id = ?",
            [customer_id]
        );

        res.status(200).json({
            message: "Customer Account Deactivated Successfully!"
        });

    } catch (error) {
        console.error("Deactivate Customer Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};
// Reactivate Customer Account
const reactivateCustomer = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (!customer_id || !Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const [customers] = await db.execute(
            'SELECT customer_id, account_status FROM customers WHERE customer_id = ?',
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        if (customers[0].account_status === 'Active') {
            return res.status(400).json({
                message: "Customer Account Is Already Active!"
            });
        }

        await db.execute(
            "UPDATE customers SET account_status = 'Active' WHERE customer_id = ?",
            [customer_id]
        );

        res.status(200).json({
            message: "Customer Account Reactivated Successfully!"
        });

    } catch (error) {
        console.error("Reactivate Customer Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};



// Soft Delete Customer
const deleteCustomer = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (!customer_id || !Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const [customers] = await db.execute(
            'SELECT customer_id, is_deleted FROM customers WHERE customer_id = ?',
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        if (customers[0].is_deleted) {
            return res.status(400).json({
                message: "Customer Is Already Deleted!"
            });
        }

        await db.execute(
            "UPDATE customers SET is_deleted = TRUE, account_status = 'Inactive' WHERE customer_id = ?",
            [customer_id]
        );

        res.status(200).json({
            message: "Customer Deleted Successfully!"
        });

    } catch (error) {
        console.error("Delete Customer Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};

// Get All Deleted Customers
const getDeletedCustomers = async (req, res) => {
    try {
        const [customers] = await db.execute(`
            SELECT
                customer_id,
                full_name,
                account_number,
                email,
                phone,
                account_type,
                balance,
                account_status,
                is_deleted,
                created_at
            FROM customers
            WHERE is_deleted = TRUE
            ORDER BY customer_id DESC
        `);

        res.status(200).json({
            message: "Deleted Customers Retrieved Successfully!",
            total_deleted_customers: customers.length,
            customers: customers
        });

    } catch (error) {
        console.error("Get Deleted Customers Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};


// Restore Deleted Customer
const restoreDeletedCustomer = async (req, res) => {
    try {
        const { customer_id } = req.params;

        if (!customer_id || !Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
            return res.status(400).json({
                message: "Invalid Customer ID!"
            });
        }

        const [customers] = await db.execute(
            'SELECT customer_id, is_deleted FROM customers WHERE customer_id = ?',
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                message: "Customer Not Found!"
            });
        }

        if (!customers[0].is_deleted) {
            return res.status(400).json({
                message: "Customer Is Not Deleted!"
            });
        }

        await db.execute(
            "UPDATE customers SET is_deleted = FALSE, account_status = 'Active' WHERE customer_id = ?",
            [customer_id]
        );

        res.status(200).json({
            message: "Customer Restored Successfully!"
        });

    } catch (error) {
        console.error("Restore Customer Error:", error);

        res.status(500).json({
            message: "Server Error!"
        });
    }
};

console.log("DELETE CUSTOMERS FUNCTION:", typeof deleteCustomer);
module.exports = {
    getAllCustomers,
    getCustomerById,
    searchCustomerByAccountNumber,
    updateCustomerDetails,
    deactivateCustomer,
    reactivateCustomer,
    deleteCustomer,
    restoreDeletedCustomer,
    getDeletedCustomers
};