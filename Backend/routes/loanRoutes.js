const express = require('express');
const router = express.Router();
console.log("LOAN ROUTES FFILE LOADED SECCESSFULLY");
router.get('/check', (req, res) => {
    res.json({
        message: "LOAN ROUTER CONNECTED SUCCESSFULLY!"
    });
});

const {
    applyLoan,
    getMyLoans,
    applyPublicLoan
} = require('../controllers/loanController');
console.log(
    "LOAN CONTROLLER FILE:",
    require.resolve('../controllers/loanController')
);

console.log(
    "LOAN CONTROLLER EXPORTS:",
    Object.keys(require('../controllers/loanController'))
);

const verifyToken = require('../middleware/authMiddleware');


router.post('/apply-public-test', (req, res) => {
    res.json({
        message: "PUBLIC LOAN POST ROUTE WORKING!"
    });
});
// Public Loan Application (Without Login)
router.post('/apply-public', applyPublicLoan);
// Apply for Loan (Protected Route)
router.post('/apply', verifyToken, applyLoan);
// Get My Loans (Protected Route)
router.get('/my-loans', verifyToken, getMyLoans);

module.exports = router;