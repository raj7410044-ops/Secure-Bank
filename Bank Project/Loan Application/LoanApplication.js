// ================= SECURE BANK - LOAN APPLICATION =================

const loans = {
    personal: {
        name: "Personal Loan",
        interest: "10.5% onwards",
        tenure: "Up to 5 Years",
        amount: "Up to ₹25 Lakhs",
        maxAmount: 2500000,
        maxYears: 5
    },
    home: {
        name: "Home Loan",
        interest: "8.5% onwards",
        tenure: "Up to 30 Years",
        amount: "Up to ₹5 Crores",
        maxAmount: 50000000,
        maxYears: 30
    },
    car: {
        name: "Car Loan",
        interest: "9% onwards",
        tenure: "Up to 7 Years",
        amount: "Up to ₹50 Lakhs",
        maxAmount: 5000000,
        maxYears: 7
    },
    education: {
        name: "Education Loan",
        interest: "9.5% onwards",
        tenure: "Up to 15 Years",
        amount: "Up to ₹50 Lakhs",
        maxAmount: 5000000,
        maxYears: 15
    },
    business: {
        name: "Business Loan",
        interest: "11% onwards",
        tenure: "Up to 10 Years",
        amount: "Up to ₹1 Crore",
        maxAmount: 10000000,
        maxYears: 10
    }
};

// ---------- GET LOAN TYPE FROM URL ----------
const params = new URLSearchParams(window.location.search);
const loanKey = params.get("loan") || "personal";
const selectedLoan = loans[loanKey] || loans.personal;
const loanTypeKey = loans[loanKey] ? loanKey : "personal";

// ---------- DISPLAY LOAN DETAILS ----------
document.getElementById("loanName").textContent = selectedLoan.name;
document.getElementById("interestRate").textContent = selectedLoan.interest;
document.getElementById("loanTenure").textContent = selectedLoan.tenure;
document.getElementById("loanAmount").textContent = selectedLoan.amount;

// ---------- LOAN DURATION FIELD (dynamic) ----------
const amountInput = document.getElementById("requestAmount");

const durationOptions = {
    personal: [1, 2, 3, 4, 5],
    home: [5, 10, 15, 20, 25, 30],
    car: [1, 2, 3, 4, 5, 6, 7],
    education: [1, 2, 3, 5, 7, 10, 15],
    business: [1, 2, 3, 5, 7, 10]
};

const durationLabel = document.createElement("label");
durationLabel.textContent = "Loan Duration";
durationLabel.setAttribute("for", "loanDuration");

const durationSelect = document.createElement("select");
durationSelect.id = "loanDuration";
durationSelect.name = "loanDuration";
durationSelect.required = true;

(durationOptions[loanTypeKey] || durationOptions.personal).forEach(year => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year + " Years";
    durationSelect.appendChild(option);
});

amountInput.insertAdjacentElement("afterend", durationLabel);
durationLabel.insertAdjacentElement("afterend", durationSelect);

// ---------- AMOUNT VALIDATION ----------
amountInput.max = selectedLoan.maxAmount;
amountInput.placeholder = "Maximum ₹" + selectedLoan.maxAmount.toLocaleString("en-IN");

// ---------- FORM SUBMISSION ----------
const loanForm = document.getElementById("loanForm");
const submitBtn = document.getElementById("submitBtn");

loanForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const dob = document.getElementById("dob").value;
    const employment = document.getElementById("employment").value;
    const income = Number(document.getElementById("income").value);
    const requestAmount = Number(amountInput.value);
    const durationYears = Number(durationSelect.value);
    const purpose = document.getElementById("purpose").value.trim();

    // Validation
    if (!fullName || !email || !phone || !dob || !employment || !income || !requestAmount || !purpose) {
        alert("Please fill all required details.");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    if (income <= 0 || requestAmount <= 0) {
        alert("Please enter valid income and loan amount.");
        return;
    }

    if (requestAmount > selectedLoan.maxAmount) {
        alert("Requested amount exceeds the maximum loan limit of ₹" + selectedLoan.maxAmount.toLocaleString("en-IN"));
        return;
    }

    // Convert years to months (Backend needs tenure_months)
    const tenureMonths = durationYears * 12;

    // Backend controller (applyPublicLoan) ke exact fields ke hisaab se payload
    const application = {
        applicant_name: fullName,
        applicant_email: email,
        applicant_phone: phone,
        applicant_dob: dob,
        loan_type: selectedLoan.name,      // Exact match: "Personal Loan", "Car Loan", etc.
        loan_amount: requestAmount,
        tenure_months: tenureMonths,
        loan_purpose: purpose,
        employment_type: employment,       // "Salaried", "Self Employed", "Business Owner"
        monthly_income: income
    };

    // Send to backend
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        const response = await fetch("https://secure-bank-backend-4ayn.onrender.com0/api/loans/apply-public", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(application)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Submission failed");
        }

        alert("Your " + selectedLoan.name + " application has been submitted successfully!\n\n" +
            "Application ID: " + result.loan_id + "\n" +
            "Status: " + result.loan_status);
        loanForm.reset();
        durationSelect.value = durationOptions[loanTypeKey][0];

    } catch (error) {
        console.error("Error:", error);
        alert("Error submitting application: " + error.message + "\nPlease try again.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Application";
    }
});