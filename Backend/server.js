require('dotenv').config();
const cors=require('cors');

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
app.use(cors());
console.log("MY SECURE BANK SERVER FILE IS RUNNING")

app.use(express.json());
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