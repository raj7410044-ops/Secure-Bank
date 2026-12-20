const transferForm = document.getElementById("transferForm");
const transferBtn = document.getElementById("transferBtn");

transferForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const from_account_number = document.getElementById("fromAccount").value.trim();
    const sender_name = document.getElementById("senderName").value.trim();
    const sender_phone = document.getElementById("senderPhone").value.trim();
    const to_account_number = document.getElementById("toAccount").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const remarks = document.getElementById("remarks").value.trim();

    // Validation
    if (!from_account_number || !sender_name || !sender_phone || !to_account_number || !amount) {
        alert("Please fill all required fields.");
        return;
    }

    if (!/^[0-9]{10}$/.test(sender_phone)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    if (amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (from_account_number === to_account_number) {
        alert("Sender and receiver account cannot be the same.");
        return;
    }

    try {
        transferBtn.disabled = true;
        transferBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

        const response = await fetch("https://secure-bank-backend-4ayn.onrender.com0/api/transactions/public-transfer", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from_account_number,
                to_account_number,
                amount,
                sender_name,
                sender_phone,
                remarks
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Transfer failed");
        }

        alert(
            `✅ Money Transfer Successful!\n\n` +
            `Amount: ₹${data.amount}\n` +
            `Reference Number: ${data.reference_number}\n\n` +
            `Receiver Account: ${to_account_number}`
        );

        transferForm.reset();

    } catch (error) {
        console.error("Error:", error);
        alert("Error: " + error.message);
    } finally {
        transferBtn.disabled = false;
        transferBtn.innerHTML = '<i class="fas fa-lock"></i> Transfer Money';
    }
});