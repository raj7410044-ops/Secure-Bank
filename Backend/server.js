require('dotenv').config();
const cors=require('cors');
const { rateLimit } = require('express-rate-limit');

const express = require('express');
const db = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const loanRoutes = require('./routes/loanRoutes');
const adminRoutes = require('./routes/adminRoutes');
const accountsRoutes = require('./routes/accountsRoutes');
const transactionsRoutes = require('./routes/transactionsRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const contactRoutes = require('./routes/contactRoutes');
const aiRoutes = require('./routes/aiRoutes');
console.log("AUTH ROUTES TYPE:", typeof authRoutes);
console.log("ACCOUNTS ROUTES TYPE:", typeof accountsRoutes);

const app = express();
app.use(cors({
    origin: [
        "https://raj7410044-ops.github.io",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    credentials: true
}));
console.log("MY SECURE BANK SERVER FILE IS RUNNING")

app.use(express.json());
// ================= RATE LIMITING =================
// General limiter: 15 min mein max 100 requests
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: "Too many requests, please try again later." },
    standardHeaders: true,
    legacyHeaders: false
});

// Strict limiter for auth routes: 15 min mein max 10 attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { message: "Too many attempts, please try again after 15 minutes." },
    standardHeaders: true,
    legacyHeaders: false
});

app.use('/api/', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/admin/login', authLimiter);
app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.originalUrl);
    next();
});

// Registration routes
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/ai', aiRoutes);
app.get('/test', (req, res) => {
    console.log("TEST ROUTE HIT SUCCESSFULLY");
    res.send('MAIN SERVER WORKING - NEW TEST');
});
app.post('/loan-test', (req, res) => {
    res.json({
        message: "LOAN POST ROUTE WORKING!"
    });
});


app.get('/api/auth/test', (req, res) => {
    res.send('Auth Route Working!');
});

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        const connection = await db.getConnection();

        console.log('MySQL Database Connected Successfully!');

        connection.release();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Database Connection Failed:', error.message);
    }
}

startServer();