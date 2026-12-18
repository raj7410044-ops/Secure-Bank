// Car Loan EMI Calculator

const loanAmount = document.getElementById("loanAmount");
const interestRate = document.getElementById("interestRate");
const loanTenure = document.getElementById("loanTenure");

const amountValue = document.getElementById("amountValue");
const rateValue = document.getElementById("rateValue");
const tenureValue = document.getElementById("tenureValue");

const monthlyEMI = document.getElementById("monthlyEMI");
const principal = document.getElementById("principal");
const totalInterest = document.getElementById("totalInterest");
const totalPayment = document.getElementById("totalPayment");

// Indian Currency Format

function formatRupees(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

// EMI Calculation

function calculateEMI() {

    const P = Number(loanAmount.value);
    const annualRate = Number(interestRate.value);
    const years = Number(loanTenure.value);

    const monthlyRate = annualRate / 12 / 100;
    const months = years * 12;

    let emi;

    if (monthlyRate === 0) {
        emi = P / months;
    } else {
        const power = Math.pow(1 + monthlyRate, months);
        emi = P * monthlyRate * power / (power - 1);
    }

    const totalAmount = emi * months;
    const interest = totalAmount - P;

    amountValue.textContent = formatRupees(P);
    rateValue.textContent = annualRate.toFixed(1) + "%";
    tenureValue.textContent = years + " Years";

    monthlyEMI.textContent = formatRupees(emi);
    principal.textContent = formatRupees(P);
    totalInterest.textContent = formatRupees(interest);
    totalPayment.textContent = formatRupees(totalAmount);
}

// Dynamic Events

loanAmount.addEventListener("input", calculateEMI);
interestRate.addEventListener("input", calculateEMI);
loanTenure.addEventListener("input", calculateEMI);

// Initial Calculation

calculateEMI();