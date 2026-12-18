// =====================================
// SECURE BANK - ALL ACCOUNT INFORMATION
// =====================================

const accounts = {

    // 1. SAVINGS ACCOUNT

    savings: {
        title: "Savings Account",

        subtitle: "Save money and grow your financial future.",

        overview:
            "A Savings Account is designed for individuals who want to save money securely while earning interest on their deposited balance. Customers can access their funds through banking services.",

        features: [
            "Earn interest on savings balance",
            "Secure banking services",
            "Mobile and Internet Banking",
            "ATM and Debit Card facilities",
            "Easy online money transfers",
            "Balance and transaction tracking"
        ],

        eligibility: [
            "Individuals meeting bank age requirements",
            "Valid identity and address proof",
            "KYC verification",
            "Minor accounts may be available under applicable rules"
        ],

        documents: [
            "Aadhaar Card",
            "PAN Card or Form 60",
            "Address Proof",
            "Passport Size Photograph"
        ],

        balance: "As per account variant",

        interest: "As per applicable bank rate",

        access: "Online and Offline Banking"
    },


    // 2. CURRENT ACCOUNT

    current: {
        title: "Current Account",

        subtitle: "Power your business with convenient banking.",

        overview:
            "A Current Account is designed for business owners, companies and professionals who require frequent deposits, withdrawals and regular financial transactions.",

        features: [
            "Frequent business transactions",
            "Easy fund transfers",
            "Business banking services",
            "Cheque Book facility",
            "Online Banking access",
            "Business transaction tracking"
        ],

        eligibility: [
            "Business owners",
            "Companies and partnerships",
            "Eligible professionals",
            "Valid KYC verification"
        ],

        documents: [
            "PAN Card",
            "Aadhaar Card",
            "Business Registration Proof",
            "Business Address Proof",
            "Other applicable business documents"
        ],

        balance: "As per current account variant",

        interest: "Generally non-interest-bearing",

        access: "Online and Offline Banking"
    },


    // 3. SALARY ACCOUNT

    salary: {
        title: "Salary Account",

        subtitle: "Make your salary management simple and secure.",

        overview:
            "A Salary Account is generally opened through an employer to receive monthly salary payments. It provides convenient access to salary funds and digital banking services.",

        features: [
            "Monthly salary credits",
            "Convenient digital banking",
            "Debit Card facilities",
            "ATM withdrawal facility",
            "Easy online transfers",
            "Transaction history tracking"
        ],

        eligibility: [
            "Salaried employees",
            "Employees of eligible organizations",
            "Employer-bank arrangement",
            "Valid KYC verification"
        ],

        documents: [
            "Aadhaar Card",
            "PAN Card",
            "Employee ID",
            "Address Proof",
            "Passport Size Photograph"
        ],

        balance: "Usually zero-balance, subject to terms",

        interest: "As per applicable bank rate",

        access: "Online and Offline Banking"
    },


    // 4. FIXED DEPOSIT ACCOUNT

    fd: {
        title: "Fixed Deposit Account",

        subtitle: "Grow your savings with fixed-term investments.",

        overview:
            "A Fixed Deposit allows customers to deposit a lump sum for a selected period at an agreed interest rate. It is suitable for people looking for predictable returns on their deposits.",

        features: [
            "Flexible deposit tenure",
            "Predetermined interest rate",
            "Interest payout options",
            "Reinvestment options",
            "Premature withdrawal subject to terms",
            "Secure deposit facility"
        ],

        eligibility: [
            "Eligible individual applicants",
            "Joint applicants where permitted",
            "Valid KYC verification",
            "Other eligible customer categories as per bank rules"
        ],

        documents: [
            "Aadhaar Card",
            "PAN Card",
            "Address Proof",
            "Bank Account Details",
            "Other applicable KYC documents"
        ],

        balance: "As per minimum deposit rules",

        interest: "Based on tenure and applicable FD rate",

        access: "Online and Branch Banking"
    },


    // 5. STUDENT ACCOUNT

    student: {
        title: "Student Account",

        subtitle: "Banking made simple for every student.",

        overview:
            "A Student Account is designed to help students manage their money, savings and everyday expenses. It offers convenient banking facilities and supports financial independence.",

        features: [
            "Student-friendly banking",
            "Easy money transfers",
            "Mobile Banking facility",
            "Debit Card facilities as eligible",
            "Transaction tracking",
            "Convenient savings management"
        ],

        eligibility: [
            "Students meeting bank age requirements",
            "Valid student identity",
            "KYC verification",
            "Guardian requirements for minors, where applicable"
        ],

        documents: [
            "Aadhaar Card",
            "PAN Card or Form 60",
            "Student ID Card",
            "Address Proof",
            "Guardian documents where required"
        ],

        balance: "As per student account variant",

        interest: "As per applicable bank rate",

        access: "Online and Offline Banking"
    },


    // 6. PREMIUM ACCOUNT

    premium: {
        title: "Premium Account",

        subtitle: "Experience a more personalized banking journey.",

        overview:
            "A Premium Account offers enhanced banking services and exclusive privileges to eligible customers. It is designed for customers seeking additional convenience and personalized banking support.",

        features: [
            "Priority banking services",
            "Exclusive debit card benefits",
            "Dedicated customer support",
            "Higher transaction limits as eligible",
            "Special banking offers",
            "Personalized banking assistance"
        ],

        eligibility: [
            "Must meet bank eligibility criteria",
            "Required minimum relationship value, if applicable",
            "Valid KYC verification",
            "Additional conditions as per bank policy"
        ],

        documents: [
            "Aadhaar Card",
            "PAN Card",
            "Address Proof",
            "Income Proof, if required",
            "Other applicable KYC documents"
        ],

        balance: "As per premium account variant",

        interest: "As per applicable bank rate",

        access: "Priority Online and Offline Banking"
    }

};


// =====================================
// GET SELECTED ACCOUNT FROM URL
// =====================================

const params = new URLSearchParams(window.location.search);

const accountType = params.get("type") || "savings";

const account = accounts[accountType];


// =====================================
// DISPLAY ACCOUNT INFORMATION
// =====================================

if (!account) {

    document.getElementById("accountTitle").textContent =
        "Account Not Found";

    document.getElementById("accountSubtitle").textContent =
        "Please select a valid account type.";

    document.getElementById("overviewText").textContent =
        "The requested account information is not available.";

    document.querySelectorAll(".section, .card, .apply-section")
        .forEach(section => section.style.display = "none");

} else {

    // Title and Overview

    document.getElementById("accountTitle").textContent =
        account.title;

    document.getElementById("accountSubtitle").textContent =
        account.subtitle;

    document.getElementById("overviewText").textContent =
        account.overview;


    // Account Details

    document.getElementById("accountType").textContent =
        account.title;

    document.getElementById("minimumBalance").textContent =
        account.balance;

    document.getElementById("interestRate").textContent =
        account.interest;

    document.getElementById("accountAccess").textContent =
        account.access;


    // Display Features

    const featuresList = document.getElementById("featuresList");

    account.features.forEach((feature, index) => {

        const card = document.createElement("div");

        card.className = "feature-card";

        const heading = document.createElement("h3");

        heading.textContent = "Feature " + (index + 1);

        const paragraph = document.createElement("p");

        paragraph.textContent = feature;

        card.appendChild(heading);
        card.appendChild(paragraph);

        featuresList.appendChild(card);

    });


    // Display Eligibility and Documents

    function showList(elementId, items) {

        const list = document.getElementById(elementId);

        items.forEach(item => {

            const li = document.createElement("li");

            li.textContent = item;

            list.appendChild(li);

        });

    }

    showList("eligibilityList", account.eligibility);

    showList("documentsList", account.documents);

}


// =====================================
// APPLY NOW BUTTON
// =====================================

function applyNow() {

    if (!account) return;

    window.location.href =
        "create-account.html?type=" + encodeURIComponent(accountType);

}