const express = require('express');
const router = express.Router();

const {
    depositMoney,
    withdrawMoney,
    transferMoney,
    getTransactionHistory,
    publicTransferMoney
} = require('../controllers/transactionsController');

const verifyToken = require('../middleware/authMiddleware');

console.log("TRANSACTION ROUTES LOADED:", {
    depositMoney: typeof depositMoney,
    withdrawMoney: typeof withdrawMoney,
    transferMoney: typeof transferMoney,
    getTransactionHistory: typeof getTransactionHistory,
    publicTransferMoney: typeof publicTransferMoney
});

// Protected Transaction Routes
router.post('/deposit', verifyToken, depositMoney);
router.post('/withdraw', verifyToken, withdrawMoney);
router.post('/transfer', verifyToken, transferMoney);
router.get('/history', verifyToken, getTransactionHistory);

// Public Transfer Route (Without Login)
router.post('/public-transfer', publicTransferMoney);

module.exports = router;