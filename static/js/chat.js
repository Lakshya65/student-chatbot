const chatMessages = document.getElementById("chat-messages");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const welcomeScreen = document.getElementById("welcome-screen");
const clearBtn = document.getElementById("clear-btn");
const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.querySelector(".sidebar");
const overlay = document.getElementById("sidebar-overlay");

let isLoading = false;

// ── Auto-resize textarea ──
userInput.addEventListener("input", () => {
    userInput.style.height = "auto";
    userInput.style.height = Math.min(userInput.scrollHeight, 160) + "px";
    sendBtn.disabled = userInput.value.trim() === "";
});

// ── Send on Enter (Shift+Enter = newline) ──
userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (!sendBtn.disabled && !isLoading) sendMessage();
    }
});

sendBtn.addEventListener("click", () => {
    if (!isLoading) sendMessage();
});

// ── Quick topic buttons ──
document.querySelectorAll(".topic-btn, .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
        const q = btn.getAttribute("data-q");
        if (q) {
            userInput.value = q;
            userInput.dispatchEvent(new Event("input"));
            closeSidebar();
            sendMessage();
        }
    });
});

// ── Mobile sidebar ──
menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("visible");
});

overlay.addEventListener("click", closeSidebar);

function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.remove("visible");
}

// ── Clear conversation ──
clearBtn.addEventListener("click", async () => {
    await fetch("/reset", { method: "POST" });
    chatMessages.innerHTML = "";
    chatMessages.appendChild(welcomeScreen);
    welcomeScreen.style.display = "block";
    closeSidebar();
});

// ── Core send function ──
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text || isLoading) return;

    // Hide welcome
    if (welcomeScreen.parentNode) welcomeScreen.style.display = "none";

    appendMessage("user", text);
    userInput.value = "";
    userInput.style.height = "auto";
    sendBtn.disabled = true;

    const typingEl = showTyping();
    isLoading = true;

    try {
        const res = await fetch("/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text }),
        });

        const data = await res.json();
        typingEl.remove();
        isLoading = false;

        if (data.error) {
            appendError(data.error);
        } else {
            appendMessage("bot", data.response);
        }
    } catch (err) {
        typingEl.remove();
        isLoading = false;
        appendError("Connection error. Please try again.");
    }

    scrollToBottom();
}

// ── Append message bubble ──
function appendMessage(role, text) {
    const row = document.createElement("div");
    row.className = `message-row ${role}`;

    const avatar = document.createElement("div");
    avatar.className = `avatar ${role}`;
    avatar.textContent = role === "bot" ? "🎓" : "👤";

    const bubble = document.createElement("div");
    bubble.className = `bubble ${role}`;

    if (role === "bot") {
        bubble.innerHTML = formatMarkdown(text);
    } else {
        bubble.textContent = text;
    }

    if (role === "bot") {
        row.appendChild(avatar);
        row.appendChild(bubble);
    } else {
        row.appendChild(bubble);
        row.appendChild(avatar);
    }

    chatMessages.appendChild(row);
    scrollToBottom();
}

// ── Simple markdown formatter ──
function formatMarkdown(text) {
    return text
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/^#{1,3}\s+(.+)$/gm, "<strong>$1</strong>")
        .replace(/^\* (.+)$/gm, "<li>$1</li>")
        .replace(/^\d+\.\s+(.+)$/gm, "<li>$1</li>")
        .replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>")
        .replace(/\n\n/g, "</p><p>")
        .replace(/\n/g, "<br>")
        .replace(/^(.+)$/, "<p>$1</p>");
}

// ── Typing indicator ──
function showTyping() {
    const row = document.createElement("div");
    row.className = "typing-row";

    const avatar = document.createElement("div");
    avatar.className = "avatar bot";
    avatar.textContent = "🎓";

    const bubble = document.createElement("div");
    bubble.className = "typing-bubble";
    bubble.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>`;

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatMessages.appendChild(row);
    scrollToBottom();
    return row;
}

// ── Error display ──
function appendError(msg) {
    const el = document.createElement("div");
    el.className = "error-msg";
    el.textContent = "⚠ " + msg;
    chatMessages.appendChild(el);
    scrollToBottom();
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
