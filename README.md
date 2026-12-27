# 🏦 Secure Bank Management System

A full-stack **Secure Bank Management Web Application** built with **Node.js, Express, MySQL (TiDB Cloud)** on the backend and **HTML5, CSS3, Vanilla JavaScript** on the frontend. Features a modern **Dark Blue + Gold 3D UI**, real-time transactions, loan management, premium subscriptions, AI chatbot, and a secure Admin Dashboard.

---

## 🌐 Live Demo

- **🌍 Website:** [https://raj7410044-ops.github.io/Secure-Bank/](https://raj7410044-ops.github.io/Secure-Bank/)
- **⚙️ Backend API:** [https://secure-bank-backend-4ayn.onrender.com](https://secure-bank-backend-4ayn.onrender.com)
- **🔐 Admin Login:** `admin@securebank.com` / `Admin@12345`

> ⚠️ **Note:** Backend is hosted on Render's free tier — first request may take 30-50 seconds to wake up.

---
## 📸 Screenshots

### 🏠 Home Page
![Home Page](Screenshot%202026-12-27%20133545.png)

### 🛡️ Admin Dashboard
![Admin Dashboard](Screenshot%202026-12-27%20134008.png)

### 👤 Customer Dashboard
![Customer Dashboard](Screenshot%202026-12-27%20133936.png)

### 🤖 AI Banking Assistant
![AI Chatbot](Screenshot%202026-12-27%20134218.png)

### 📝 Loan Application
![Loan Application](Screenshot%202026-12-27%20134128.png)

----
## ✨ Key Features

### 👤 Customer Portal
- **Open New Account** — Paperless registration (syncs `customers` + `accounts` tables)
- **Secure Login** — Account Number + Password with JWT authentication
- **Customer Dashboard** — Real-time balance, transaction history, loan status
- **Money Transfer** — Instant transfers with balance sync & reference number
- **5 Loan Types** — Home, Personal, Car, Education, Business with live validation
- **Premium Subscriptions** — Silver (₹99), Gold (₹299), Premium (₹599) plans
- **AI Banking Assistant** — Live rule-based chatbot connected to DB (balance, transactions, loans, support)
- **Contact Form** — Registered mobile number verification

### 🛡️ Admin Dashboard
- **Secure Admin Login** — JWT + Middleware protection
- **Customer Management** — View, Search, Edit, Deactivate/Reactivate, Soft Delete & Restore
- **Transaction Management** — All transactions with Sender Name, Phone & Reference Number
- **Loan Management** — View, Approve / Reject pending loans
- **Subscription Management** — View all premium plans purchased
- **Customer Messages** — View all contact form queries

### 🔐 Security
- Passwords hashed with **bcrypt**
- **JWT**-based authentication with token blacklist
- **Rate Limiting** — 10 attempts/15min on login/register
- **CORS** — Specific origins only
- **Parameterized SQL queries** — SQL injection protection
- `.env` and `node_modules` excluded via `.gitignore`

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript, FontAwesome 6 |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL (TiDB Cloud) |
| **Auth** | JWT, bcryptjs, Admin Middleware |
| **Security** | express-rate-limit, CORS |
| **Deployment** | GitHub Pages + Render + TiDB Cloud |

---

## 📂 Project Structure
