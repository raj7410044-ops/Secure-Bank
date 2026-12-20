const chatInput = document.getElementById("chatInput");
const chatSendBtn = document.getElementById("chatSendBtn");
const chatBody = document.getElementById("chatBody");
const chatAccountNumber = document.getElementById("chatAccountNumber");

// Add message to chat
function addMessage(text, sender) {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-msg", sender);

    if (sender === "bot" && text.startsWith("🤖")) {
        msgDiv.innerHTML = `<p>${text}</p>`;
    } else {
        msgDiv.innerHTML = `<p>${text}</p>`;
    }

    chatBody.appendChild(msgDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
}

// Send message to backend
async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    // Show user's message
    addMessage(message, "user");
    chatInput.value = "";

    // Show typing indicator
    const typingDiv = document.createElement("div");
    typingDiv.classList.add("chat-msg", "bot", "typing");
    typingDiv.innerHTML = `<p>Typing...</p>`;
    chatBody.appendChild(typingDiv);
    chatBody.scrollTop = chatBody.scrollHeight;

    try {
        const response = await fetch("https://secure-bank-backend-4ayn.onrender.com0/api/ai/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: message,
                account_number: chatAccountNumber.value.trim() || null
            })
        });

        const data = await response.json();

        // Remove typing indicator
        typingDiv.remove();

        if (!response.ok) {
            addMessage("⚠️ " + (data.reply || "Server error"), "bot");
            return;
        }

        addMessage(data.reply, "bot");

    } catch (error) {
        typingDiv.remove();
        addMessage("⚠️ Unable to connect to server. Please try again.", "bot");
        console.error("Chat Error:", error);
    }
}

// Send on button click
chatSendBtn.addEventListener("click", sendMessage);

// Send on Enter key
chatInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
    }
});