// URL se email nikaalo
const params = new URLSearchParams(window.location.search);
const urlEmail = params.get("email");

const modal = document.getElementById("subscriptionModal");
const form = document.getElementById("subscriptionForm");

// Plan choose karne pe modal kholo
function selectPlan(planName, price) {
    document.getElementById("selectedPlanName").value = planName;
    document.getElementById("selectedPlanPrice").value = price;

    document.getElementById("modalPlanTitle").textContent = planName;
    document.getElementById("modalPlanPrice").textContent = "₹" + price + " / Month";

    if (urlEmail) {
        document.getElementById("subEmail").value = urlEmail;
    }

    modal.classList.add("active");
}

// Modal band karo
function closeModal() {
    modal.classList.remove("active");
}

// Form submit -> Backend pe bhejo
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const payload = {
        full_name: document.getElementById("subFullName").value.trim(),
        email: document.getElementById("subEmail").value.trim(),
        phone: document.getElementById("subPhone").value.trim(),
        account_number: document.getElementById("subAccount").value.trim() || null,
        payment_method: document.getElementById("subPayment").value,
        plan_name: document.getElementById("selectedPlanName").value,
        price: Number(document.getElementById("selectedPlanPrice").value)
    };

    if (!payload.full_name || !payload.email || !payload.phone || !payload.payment_method) {
        alert("Please fill all required details.");
        return;
    }

    if (!/^[0-9]{10}$/.test(payload.phone)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    try {
        const response = await fetch("https://secure-bank-backend-4ayn.onrender.com0/api/subscriptions/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Subscription failed");
        }

        alert(
            `🎉 Subscription Successful!\n\n` +
            `Name: ${payload.full_name}\n` +
            `Plan: ${payload.plan_name}\n` +
            `Price: ₹${payload.price} / Month\n\n` +
            `Thank you for choosing Secure Bank!`
        );

        closeModal();
        window.location.href = "index.html";

    } catch (error) {
        console.error("Error:", error);
        alert("Error: " + error.message);
    }
});