const express = require('express');
const router = express.Router();
const db = require('../config/db');

const {
    getAllTransactions,
    getCustomerTransactions
} = require('../controllers/adminTransactionController');

const {
    registerAdmin,
    loginAdmin,
    getAllLoans,
    updateLoanStatus
} = require('../controllers/adminController');

const adminMiddleware = require('../middleware/adminMiddleware');

const { getAdminDashboard } = require('../controllers/adminDashboardController');

const {
    getAllCustomers,
    getCustomerById,
    searchCustomerByAccountNumber,
    updateCustomerDetails,
    deactivateCustomer,
    reactivateCustomer,
    deleteCustomer,
    restoreDeletedCustomer,
    getDeletedCustomers
} = require('../controllers/adminCustomerController');

// Admin Registration
router.post('/register', registerAdmin);

// Admin Login
router.post('/login', loginAdmin);

// Admin Loan Management
router.get('/loans', adminMiddleware, getAllLoans);
router.put('/loans/:loan_id/status', adminMiddleware, updateLoanStatus);

// Admin Dashboard
router.get('/dashboard', adminMiddleware, getAdminDashboard);

// Customer Management
router.get('/customers', adminMiddleware, getAllCustomers);

// IMPORTANT: Deleted route must be before customer ID route
router.get('/customers/deleted', adminMiddleware, getDeletedCustomers);

// Search Customer by Account Number
router.get('/customers/account/:account_number', adminMiddleware, searchCustomerByAccountNumber);

// Get Customer by ID
router.get('/customers/:customer_id', adminMiddleware, getCustomerById);

// Update Customer
router.put('/customers/:customer_id', adminMiddleware, updateCustomerDetails);

// Deactivate Customer
router.put('/customers/:customer_id/deactivate', adminMiddleware, deactivateCustomer);

// Reactivate Customer
router.put('/customers/:customer_id/reactivate', adminMiddleware, reactivateCustomer);

// Delete Customer
router.delete('/customers/:customer_id', adminMiddleware, deleteCustomer);

// Restore Deleted Customer
router.put('/customers/:customer_id/restore', adminMiddleware, restoreDeletedCustomer);

// Get All Transactions
router.get('/transactions', adminMiddleware, getAllTransactions);

// Get Customer Transaction History
router.get('/transactions/customer/:customer_id', adminMiddleware, getCustomerTransactions);

// Admin Subscription Management
router.get('/subscriptions', adminMiddleware, async (req, res) => {
    try {
        const [subscriptions] = await db.execute(
            `SELECT subscription_id, full_name, email, phone, account_number,
                    payment_method, plan_name, price, status, subscribed_at
             FROM subscriptions
             ORDER BY subscribed_at DESC`
        );
        res.status(200).json({
            message: "All Subscriptions Retrieved Successfully!",
            total_subscriptions: subscriptions.length,
            subscriptions: subscriptions
        });
    } catch (error) {
        console.error("Get Subscriptions Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
});

// ========================================
// Admin Contact Messages (NEW)
// ========================================
router.get('/contact-messages', adminMiddleware, async (req, res) => {
    try {
        const [messages] = await db.execute(
            `SELECT message_id, full_name, email, phone, message, status, created_at
             FROM contact_messages
             ORDER BY created_at DESC`
        );
        res.status(200).json({
            message: "All Contact Messages Retrieved Successfully!",
            total_messages: messages.length,
            messages: messages
        });
    } catch (error) {
        console.error("Get Contact Messages Error:", error);
        res.status(500).json({ message: "Server Error!" });
    }
});

console.log("ADMIN ROUTES LOADED SUCCESSFULLY");

console.log(
    "CHECK ROUTE ORDER:",
    router.stack
        .filter(layer => layer.route)
        .map(layer => layer.route.path)
);
module.exports = router;