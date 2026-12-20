// ================= SECURE BANK - ADMIN LOGIN =================

// Clear any autofilled values on page load
window.addEventListener("load", function () {
    document.getElementById("adminEmail").value = "";
    document.getElementById("adminPassword").value = "";
});

const adminLoginForm = document.getElementById("adminLoginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const loginBtn = document.getElementById("loginBtn");
const loginMessage = document.getElementById("loginMessage");

adminLoginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    loginMessage.textContent = "";
    loginMessage.style.color = "red";

    const email = adminEmail.value.trim();
    const password = adminPassword.value.trim();

    if (!email || !password) {
        loginMessage.textContent = "Please enter email and password.";
        return;
    }

    try {
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

        const response = await fetch("https://secure-bank-backend-4ayn.onrender.com0/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Save token & admin details
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("adminDetails", JSON.stringify(data.admin));

        loginMessage.style.color = "green";
        loginMessage.textContent = "Login Successful! Redirecting...";

        setTimeout(() => {
            window.location.href = "AdminDashboard.html";
        }, 800);

    } catch (error) {
        console.error("Admin Login Error:", error);
        loginMessage.style.color = "red";
        loginMessage.textContent = error.message || "Unable to login. Please try again.";
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = '<i class="fas fa-right-to-bracket"></i> Login';
    }
});