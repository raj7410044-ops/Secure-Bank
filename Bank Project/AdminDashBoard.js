// Check Admin Login
const adminToken = localStorage.getItem("adminToken");

if (!adminToken) {
    window.location.href = "AdminLogin.html";
}

// Get Admin Details
const adminDetails = JSON.parse(
    localStorage.getItem("adminDetails") || "null"
);

// Admin Logout
document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");

    window.location.href = "AdminLogin.html";
});


// Load All Customers
async function loadCustomers() {
    const customerTableBody = document.getElementById("customerTableBody");
    const message = document.getElementById("message");

    try {
        const response = await fetch(
            "https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to Load Customers!");
        }

        const customers = data.customers;

        customerTableBody.innerHTML = "";

        if (customers.length === 0) {
            customerTableBody.innerHTML = `
                <tr>
                    <td colspan="8">No Customers Found</td>
                </tr>
            `;
        }

        customers.forEach(customer => {
            console.log(
                "Customers:", customer.customer_id,
                "Status:", customer.account_status
            );
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${customer.customer_id}</td>
                <td></td>
                <td>${customer.account_number}</td>
                <td></td>
                <td>${customer.phone || "-"}</td>
                <td>${customer.account_type || "-"}</td>
                <td>₹${Number(customer.balance).toFixed(2)}</td>
                <td>
    <button
        class="status-btn"
        data-id="${customer.customer_id}"
        data-status="${customer.account_status}"
    >
        ${customer.account_status === "Active" ? "Deactivate" : "Reactivate"}
    </button>

    <button
    class="delete-btn"
    data-id="${customer.customer_id}"
>
    Delete
</button>
<button
    class="edit-btn"
    data-id="${customer.customer_id}"
>
    Edit
</button>

<button
    class="view-btn"
    data-id="${customer.customer_id}"
>
    View
</button>
</td>
            `;

            row.children[1].textContent = customer.full_name;
            row.children[3].textContent = customer.email;

            customerTableBody.appendChild(row);
        });

        document.getElementById("totalCustomers").textContent =
            data.total_customers;
            // Active Customers Count
const activeCount = customers.filter(
    customer => customer.account_status === "Active"
).length;

// Inactive Customers Count
const inactiveCount = customers.filter(
    customer => customer.account_status === "Inactive"
).length;

// Update Dashboard Statistics
document.getElementById("activeCustomers").textContent =
    activeCount;

document.getElementById("inactiveCustomers").textContent =
    inactiveCount;

        message.style.color = "green";
        message.textContent = data.message;

    } catch (error) {
        customerTableBody.innerHTML = `
            <tr>
                <td colspan="8">${error.message}</td>
            </tr>
        `;

        message.style.color = "red";
        message.textContent = error.message;
    }
}

// Automatically Load Customers
loadCustomers();


// Search Customer by Account Number
document.getElementById("searchBtn").addEventListener("click", async function () {

    const accountNumber = document.getElementById("searchAccount").value.trim();

    const message = document.getElementById("message");

    if (!accountNumber) {
        message.style.color = "red";
        message.textContent = "Please Enter Account Number!";
        return;
    }

    try {
        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/account/${encodeURIComponent(accountNumber)}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Customer Not Found!");
        }

        const customer = data.customer;

        const tbody = document.getElementById("customerTableBody");

        tbody.innerHTML = "";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${customer.customer_id}</td>
            <td></td>
            <td>${customer.account_number}</td>
            <td></td>
            <td>${customer.phone || "-"}</td>
            <td>${customer.account_type || "-"}</td>
            <td>₹${Number(customer.balance).toFixed(2)}</td>
            <td>Found</td>
        `;

        row.children[1].textContent = customer.full_name;
        row.children[3].textContent = customer.email;

        tbody.appendChild(row);

        message.style.color = "green";
        message.textContent = "Customer Found Successfully!";

    } catch (error) {
        document.getElementById("customerTableBody").innerHTML = `
            <tr>
                <td colspan="8">${error.message}</td>
            </tr>
        `;

        message.style.color = "red";
        message.textContent = error.message;
    }
});


// Show All Customers
document.getElementById("showAllBtn").addEventListener("click", function () {

    document.getElementById("searchAccount").value = "";

    loadCustomers();

});




// Deactivate / Reactivate Customer Account
document.getElementById("customerTableBody").addEventListener("click", async function (event) {

    if (!event.target.classList.contains("status-btn")) {
        return;
    }

    const button = event.target;
    const customerId = button.dataset.id;
    const currentStatus = button.dataset.status;

    const action = currentStatus === "Active"
        ? "deactivate"
        : "reactivate";

    const confirmed = confirm(
        `Are you sure you want to ${action} this customer account?`
    );

    if (!confirmed) {
        return;
    }

    try {
        button.disabled = true;

        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/${customerId}/${action}`,
            {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Action Failed!");
        }

        document.getElementById("message").style.color = "green";
        document.getElementById("message").textContent = data.message;

        await loadCustomers();

    } catch (error) {
        document.getElementById("message").style.color = "red";
        document.getElementById("message").textContent = error.message;

        button.disabled = false;
    }
});




// Delete Customer
document.getElementById("customerTableBody").addEventListener("click", async function (event) {

    if (!event.target.classList.contains("delete-btn")) {
        return;
    }

    const button = event.target;
    const customerId = button.dataset.id;

    const confirmed = confirm(
        "Are you sure you want to delete this customer?"
    );

    if (!confirmed) {
        return;
    }

    try {
        button.disabled = true;

        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/${customerId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Delete Failed!");
        }

        document.getElementById("message").style.color = "green";
        document.getElementById("message").textContent = data.message;

        await loadCustomers();

    } catch (error) {
        document.getElementById("message").style.color = "red";
        document.getElementById("message").textContent = error.message;

        button.disabled = false;
    }
});




// Load Deleted Customers
async function loadDeletedCustomers() {

    const tbody = document.getElementById("deletedCustomerTableBody");

    try {
        const response = await fetch(
            "https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/deleted",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to Load Deleted Customers!");
        }

        const customers = data.customers;

        tbody.innerHTML = "";

        if (!customers || customers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5">No Deleted Customers Found</td>
                </tr>
            `;
            return;
        }

        customers.forEach(customer => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${customer.customer_id}</td>
                <td></td>
                <td>${customer.account_number}</td>
                <td></td>
                <td>
                    <button
                        class="restore-btn"
                        data-id="${customer.customer_id}"
                    >
                        Restore
                    </button>
                </td>
            `;

            row.children[1].textContent = customer.full_name;
            row.children[3].textContent = customer.email;

            tbody.appendChild(row);
        });

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">${error.message}</td>
            </tr>
        `;
    }
}


// Show Deleted Customers Button
document.getElementById("showDeletedBtn").addEventListener("click", function () {
    loadDeletedCustomers();
});




// Restore Deleted Customer
document.getElementById("deletedCustomerTableBody").addEventListener("click", async function(event) {

    if (!event.target.classList.contains("restore-btn")) return;

    const button = event.target;
    const customerId = button.dataset.id;

    const confirmed = confirm("Are you sure you want to restore this customer?");

    if (!confirmed) return;

    try {
        button.disabled = true;

        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/${customerId}/restore`,
            {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Restore Failed!");
        }

        const message = document.getElementById("message");
        message.style.color = "green";
        message.textContent = data.message;

        await loadDeletedCustomers();
        await loadCustomers();

    } catch (error) {
        const message = document.getElementById("message");
        message.style.color = "red";
        message.textContent = error.message;

        button.disabled = false;
    }
});




// Open Edit Customer Modal
document.getElementById("customerTableBody").addEventListener("click", async function(event) {

    if (!event.target.classList.contains("edit-btn")) return;

    const customerId = event.target.dataset.id;

    try {
        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/${customerId}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Customer Details Load Failed!");
        }

        const customer = data.customer;

        document.getElementById("editCustomerId").value = customer.customer_id;
        document.getElementById("editFullName").value = customer.full_name || "";
        document.getElementById("editEmail").value = customer.email || "";
        document.getElementById("editPhone").value = customer.phone || "";
        document.getElementById("editAddress").value = customer.full_address || "";
        document.getElementById("editCity").value = customer.city || "";
        document.getElementById("editState").value = customer.state || "";
        document.getElementById("editPinCode").value = customer.pin_code || "";

        document.getElementById("editCustomerModal").style.display = "flex";

    } catch (error) {
        alert(error.message);
    }
});

// Close Edit Modal
document.getElementById("closeEditModal").addEventListener("click", function() {
    document.getElementById("editCustomerModal").style.display = "none";
});



// Save Edited Customer Details
document.getElementById("editCustomerForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const customerId = document.getElementById("editCustomerId").value;

    const updatedDetails = {
        full_name: document.getElementById("editFullName").value.trim(),
        email: document.getElementById("editEmail").value.trim(),
        phone: document.getElementById("editPhone").value.trim(),
        full_address: document.getElementById("editAddress").value.trim(),
        city: document.getElementById("editCity").value.trim(),
        state: document.getElementById("editState").value.trim(),
        pin_code: document.getElementById("editPinCode").value.trim()
    };

    try {
        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/${customerId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify(updatedDetails)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Customer Update Failed!");
        }

        document.getElementById("editCustomerModal").style.display = "none";

        const message = document.getElementById("message");
        message.style.color = "green";
        message.textContent = data.message;

        await loadCustomers();

    } catch (error) {
        alert(error.message);
    }
});




// View Customer Details
document.getElementById("customerTableBody").addEventListener("click", async function(event) {

    if (!event.target.classList.contains("view-btn")) return;

    const customerId = event.target.dataset.id;

    try {
        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/customers/${customerId}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to Load Customer Details!");
        }

        const customer = data.customer;

        document.getElementById("viewCustomerId").textContent = customer.customer_id ?? "-";
        document.getElementById("viewFullName").textContent = customer.full_name ?? "-";
        document.getElementById("viewAccountNumber").textContent = customer.account_number ?? "-";
        document.getElementById("viewEmail").textContent = customer.email ?? "-";
        document.getElementById("viewPhone").textContent = customer.phone ?? "-";
        document.getElementById("viewAccountType").textContent = customer.account_type ?? "-";
        document.getElementById("viewBalance").textContent = Number(customer.balance || 0).toFixed(2);
        document.getElementById("viewAddress").textContent = customer.full_address ?? "-";
        document.getElementById("viewCity").textContent = customer.city ?? "-";
        document.getElementById("viewState").textContent = customer.state ?? "-";
        document.getElementById("viewPinCode").textContent = customer.pin_code ?? "-";
        document.getElementById("viewStatus").textContent = customer.account_status ?? "-";

        document.getElementById("viewCustomerModal").style.display = "flex";

    } catch (error) {
        alert(error.message);
    }
});


// Close View Customer Modal
document.getElementById("closeViewModal").addEventListener("click", function() {
    document.getElementById("viewCustomerModal").style.display = "none";
});


// =====================================
// ADMIN TRANSACTION MANAGEMENT
// =====================================

let allTransactions = [];

// Display Transactions
function displayTransactions(transactions) {

    const tbody = document.getElementById("transactionTableBody");

    tbody.innerHTML = "";

    if (!transactions || transactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11">No Transactions Found!</td>
            </tr>
        `;
        return;
    }

    transactions.forEach(transaction => {

        const row = document.createElement("tr");

        const values = [
            transaction.transaction_id,
            transaction.transaction_type,
            "₹" + Number(transaction.amount).toFixed(2),
            transaction.from_account || "-",
            transaction.to_account || "-",
            transaction.sender_name || "-",
            transaction.sender_phone || "-",
            transaction.receiver_name || "-",
            transaction.transaction_status || "-",
            transaction.reference_number || "-",
            transaction.created_at
                ? new Date(transaction.created_at).toLocaleString("en-IN")
                : "-"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
}

// View Transaction Details Modal Logic
function viewTransactionDetails(transaction) {

    document.getElementById("detailTransactionId").textContent =
        transaction.transaction_id || "-";

    document.getElementById("detailReferenceNumber").textContent =
        transaction.reference_number || "-";

    document.getElementById("detailTransactionType").textContent =
        transaction.transaction_type || "-";

    document.getElementById("detailAmount").textContent =
        Number(transaction.amount).toFixed(2);

    document.getElementById("detailSenderName").textContent =
        transaction.sender_name || "-";

    document.getElementById("detailFromAccount").textContent =
        transaction.from_account || "-";

    document.getElementById("detailReceiverName").textContent =
        transaction.receiver_name || "-";

    document.getElementById("detailToAccount").textContent =
        transaction.to_account || "-";

    document.getElementById("detailStatus").textContent =
        transaction.transaction_status || "-";

    document.getElementById("detailDate").textContent =
        transaction.created_at
            ? new Date(transaction.created_at).toLocaleString("en-IN")
            : "-";

    document.getElementById("viewTransactionModal").style.display = "block";
}

// Close Transaction Details Modal
document.getElementById("closeTransactionModal")
    .addEventListener("click", function() {

        document.getElementById("viewTransactionModal")
            .style.display = "none";

    });


// Load All Transactions
async function loadAllTransactions() {

    const tbody = document.getElementById("transactionTableBody");
    const message = document.getElementById("transactionMessage");

    try {

        tbody.innerHTML = `
            <tr>
                <td colspan="12">Loading Transactions...</td>
            </tr>
        `;
            
        const response = await fetch(
            "https://secure-bank-backend-4ayn.onrender.com0/api/admin/transactions",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable To Load Transactions!");
        }

        allTransactions = data.transactions;

        displayTransactions(allTransactions);
        await loadCustomers();
        message.style.color = "green";
        message.textContent = data.message;
        
    } catch (error) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8">${error.message}</td>
            </tr>
        `;

        message.style.color = "red";
        message.textContent = error.message;
    }
}


// Transaction Type Filters
document.querySelectorAll(".transaction-filter").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".transaction-filter")
            .forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        const type = this.dataset.type;

        if (type === "All") {
            displayTransactions(allTransactions);
        } else {

            const filteredTransactions = allTransactions.filter(
                transaction => transaction.transaction_type === type
            );

            displayTransactions(filteredTransactions);
        }

    });

});


// Show All Transactions Button
document.getElementById("allTransactionsBtn")
    .addEventListener("click", function() {

        document.getElementById("transactionCustomerId").value = "";

        loadAllTransactions();

        document.querySelectorAll(".transaction-filter")
            .forEach(btn => btn.classList.remove("active"));

        document.querySelector(
            '.transaction-filter[data-type="All"]'
        ).classList.add("active");

    });


// Customer Transaction History
document.getElementById("customerTransactionBtn")
    .addEventListener("click", async function() {

        const customerId = document.getElementById(
            "transactionCustomerId"
        ).value.trim();

        const tbody = document.getElementById("transactionTableBody");
        const message = document.getElementById("transactionMessage");

        if (!customerId || !/^[1-9]\d*$/.test(customerId)) {

            message.style.color = "red";
            message.textContent = "Please Enter A Valid Customer ID!";
            return;
        }

        try {

            tbody.innerHTML = `
                <tr>
                    <td colspan="12">Loading Customer History...</td>
                </tr>
            `;
         
            const response = await fetch(
                `https://secure-bank-backend-4ayn.onrender.com0/api/admin/transactions/customer/${encodeURIComponent(customerId)}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${adminToken}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable To Load History!");
            }

            displayTransactions(data.transactions);
            await loadCustomers();
            message.style.color = "green";
            message.textContent =
                `Customer ID ${customerId}: ${data.total_transactions} Transactions Found`;

            document.querySelectorAll(".transaction-filter")
                .forEach(btn => btn.classList.remove("active"));

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

            tbody.innerHTML = `
                <tr>
                    <td colspan="8">${error.message}</td>
                </tr>
            `;
        }

    });




    // =====================================
// ADMIN LOAN MANAGEMENT
// =====================================

// Load All Loan Applications
async function loadAllLoans() {

    const tbody = document.getElementById("loanTableBody");
    const message = document.getElementById("loanMessage");

    try {

        tbody.innerHTML = `
            <tr>
                <td colspan="11">Loading Loans...</td>
            </tr>
        `;

        const response = await fetch(
            "https://secure-bank-backend-4ayn.onrender.com0/api/admin/loans",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable To Load Loans!");
        }

        tbody.innerHTML = "";

        if (!data.loans || data.loans.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="11">No Loan Applications Found!</td>
                </tr>
            `;
            return;
        }

        data.loans.forEach(loan => {

            const row = document.createElement("tr");

            const values = [
                loan.loan_id,
                loan.customer_id,
                loan.full_name,
                loan.account_number,
                loan.loan_type,
                "₹" + Number(loan.loan_amount).toFixed(2),
                loan.interest_rate + "%",
                loan.tenure_months + " Months",
                loan.loan_status,
                loan.applied_at
                    ? new Date(loan.applied_at).toLocaleDateString("en-IN")
                    : "-",
                "-"
            ];

            values.slice(0, 10).forEach(value => {
    const cell = document.createElement("td");
    cell.textContent = value ?? "-";
    row.appendChild(cell);
});

// Action Buttons
const actionCell = document.createElement("td");

// View Details Button
const viewButton = document.createElement("button");
viewButton.textContent = "View Details";
viewButton.className = "view-loan-btn";
viewButton.addEventListener("click", function() {
    viewLoanDetails(loan);
});
actionCell.appendChild(viewButton);

// Approve & Reject Buttons (Only Pending Loans)
if (loan.loan_status === "Pending") {

    const approveButton = document.createElement("button");
    approveButton.textContent = "Approve";
    approveButton.className = "approve-loan-btn";
    approveButton.addEventListener("click", function() {
        updateLoanStatus(loan.loan_id, "Approved");
    });

    const rejectButton = document.createElement("button");
    rejectButton.textContent = "Reject";
    rejectButton.className = "reject-loan-btn";
    rejectButton.addEventListener("click", function() {
        updateLoanStatus(loan.loan_id, "Rejected");
    });

    actionCell.appendChild(approveButton);
    actionCell.appendChild(rejectButton);
}

row.appendChild(actionCell);
tbody.appendChild(row);
        });

        message.style.color = "green";
        message.textContent = data.message;

    } catch (error) {

        tbody.innerHTML = `
            <tr>
                <td colspan="11">${error.message}</td>
            </tr>
        `;

        message.style.color = "red";
        message.textContent = error.message;
    }
}


// Load Loans Button
document.getElementById("loadLoansBtn")
    .addEventListener("click", loadAllLoans);



    // =====================================
// VIEW LOAN DETAILS
// =====================================

function viewLoanDetails(loan) {

    document.getElementById("detailLoanCustomerId").textContent =
        loan.customer_id ?? "-";

    document.getElementById("detailLoanCustomerName").textContent =
        loan.full_name ?? "-";

    document.getElementById("detailLoanAccountNumber").textContent =
        loan.account_number ?? "-";

    document.getElementById("detailLoanId").textContent =
        loan.loan_id ?? "-";

    document.getElementById("detailLoanType").textContent =
        loan.loan_type ?? "-";

    document.getElementById("detailLoanAmount").textContent =
        Number(loan.loan_amount || 0).toFixed(2);

    document.getElementById("detailLoanInterest").textContent =
        loan.interest_rate ?? "-";

    document.getElementById("detailLoanTenure").textContent =
        loan.tenure_months ?? "-";

    document.getElementById("detailLoanPurpose").textContent =
        loan.loan_purpose ?? "-";

    document.getElementById("detailLoanStatus").textContent =
        loan.loan_status ?? "-";

    document.getElementById("detailLoanDate").textContent =
        loan.applied_at
            ? new Date(loan.applied_at).toLocaleDateString("en-IN")
            : "-";

    document.getElementById("viewLoanModal").style.display = "flex";
}


// Close Loan Details Modal
document.getElementById("closeLoanModal")
    .addEventListener("click", function() {

        document.getElementById("viewLoanModal").style.display = "none";

    });




    // =====================================
// UPDATE LOAN STATUS
// =====================================

async function updateLoanStatus(loanId, status) {

    const confirmAction = confirm(
        `Are you sure you want to ${status} this loan?`
    );

    if (!confirmAction) {
        return;
    }

    try {

        const response = await fetch(
            `https://secure-bank-backend-4ayn.onrender.com0/api/admin/loans/${loanId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    loan_status: status,
                    admin_remarks: `Loan ${status} by Admin`
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update loan status!");
        }

        alert(data.message || `Loan ${status} Successfully!`);

        loadAllLoans();

    } catch (error) {

        alert(error.message);

    }
}




// =====================================
// ADMIN SUBSCRIPTION MANAGEMENT
// =====================================

async function loadAllSubscriptions() {
    const tbody = document.getElementById("subscriptionTableBody");
    const message = document.getElementById("subscriptionMessage");

    try {
        tbody.innerHTML = `
            <tr>
                <td colspan="10">Loading Subscriptions...</td>
            </tr>
        `;

        const response = await fetch(
            "https://secure-bank-backend-4ayn.onrender.com0/api/admin/subscriptions",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable To Load Subscriptions!");
        }

        tbody.innerHTML = "";

        if (!data.subscriptions || data.subscriptions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10">No Subscriptions Found!</td>
                </tr>
            `;
            message.style.color = "green";
            message.textContent = "No Subscriptions Found!";
            return;
        }

        data.subscriptions.forEach(sub => {
            const row = document.createElement("tr");

            const values = [
                sub.subscription_id,
                sub.full_name || "-",
                sub.email || "-",
                sub.phone || "-",
                sub.account_number || "-",
                sub.plan_name || "-",
                "₹" + Number(sub.price || 0).toFixed(0),
                sub.payment_method || "-",
                sub.status || "-",
                sub.subscribed_at
                    ? new Date(sub.subscribed_at).toLocaleString("en-IN")
                    : "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

        message.style.color = "green";
        message.textContent = `${data.total_subscriptions} Subscriptions Loaded Successfully!`;

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10">${error.message}</td>
            </tr>
        `;
        message.style.color = "red";
        message.textContent = error.message;
    }
}

// Load Subscriptions Button
const loadSubscriptionsBtn = document.getElementById("loadSubscriptionsBtn");
if (loadSubscriptionsBtn) {
    loadSubscriptionsBtn.addEventListener("click", loadAllSubscriptions);
}


// =====================================
// ADMIN CONTACT MESSAGES MANAGEMENT
// =====================================

async function loadContactMessages() {
    const tbody = document.getElementById("contactMessagesTableBody");
    const message = document.getElementById("contactMessageStatus");

    try {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">Loading Messages...</td>
            </tr>
        `;

        const response = await fetch(
            "https://secure-bank-backend-4ayn.onrender.com0/api/admin/contact-messages",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable To Load Messages!");
        }

        tbody.innerHTML = "";

        if (!data.messages || data.messages.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">No Customer Messages Found!</td>
                </tr>
            `;
            message.style.color = "green";
            message.textContent = "No Messages Found!";
            return;
        }

        data.messages.forEach(msg => {
            const row = document.createElement("tr");

            const values = [
                msg.message_id,
                msg.full_name || "-",
                msg.email || "-",
                msg.phone || "-",
                msg.message || "-",
                msg.status || "Pending",
                msg.created_at
                    ? new Date(msg.created_at).toLocaleString("en-IN")
                    : "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

        message.style.color = "green";
        message.textContent = `${data.total_messages} Messages Loaded Successfully!`;

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">${error.message}</td>
            </tr>
        `;
        message.style.color = "red";
        message.textContent = error.message;
    }
}

// Load Messages Button
const loadContactMessagesBtn = document.getElementById("loadContactMessagesBtn");
if (loadContactMessagesBtn) {
    loadContactMessagesBtn.addEventListener("click", loadContactMessages);
}