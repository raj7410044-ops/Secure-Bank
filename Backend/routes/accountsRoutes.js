const express = require('express');
const router = express.Router();

const accountsController = require('../controllers/accountsController');

console.log("CONTROLLER EXPORTS:", Object.keys(accountsController));

const getMyAccount = accountsController.getMyAccount;

const verifyToken = require('../middleware/authMiddleware');

// Protected Accounts Route
console.log("VERIFY TOKEN TYPE:", typeof verifyToken);
console.log("GET MY ACCOUNT TYPE:", typeof getMyAccount);
router.get('/my-account', verifyToken, getMyAccount);

console.log("ACCOUNTS ROUTER TYPE:", typeof router);
module.exports = router;