const chatButton = document.getElementById('chatButton');
const chatWindow = document.getElementById('chatWindow');
const closeWindowBtn = document.getElementById('closeWindowBtn');
const minimizeBtn = document.getElementById('minimizeBtn');
const chatBody = document.getElementById('chatBody');
const messagesContainer = document.getElementById('messagesContainer');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');
const welcomeMessage = document.getElementById('welcomeMessage');
const quickQuestions = document.getElementById('quickQuestions');
const notificationBadge = document.getElementById('notificationBadge');

let messageCount = 0;

const botAvatarSVG = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><line x1="50" y1="15" x2="50" y2="30"/><circle cx="50" cy="10" r="5"/><rect x="25" y="30" width="50" height="40" rx="8"/><circle cx="38" cy="45" r="6"/><circle cx="62" cy="45" r="6"/><rect x="35" y="58" width="30" height="6" rx="2"/><rect x="18" y="42" width="7" height="16" rx="2"/><rect x="75" y="42" width="7" height="16" rx="2"/><rect x="42" y="70" width="16" height="8"/></svg>`;

function init() { setupEventListeners(); }

function setupEventListeners() {
    chatButton.addEventListener('click', () => { chatWindow.classList.add('active'); chatButton.classList.add('hidden'); chatInput.focus(); });
    closeWindowBtn.addEventListener('click', () => { chatWindow.classList.remove('active'); chatButton.classList.remove('hidden'); });
    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
}

function sendMessage() {
    const text = chatInput.value.trim();
    if (text) { sendUserMessage(text); chatInput.value = ''; }
}

async function sendUserMessage(text) {
    if (messageCount === 0) { welcomeMessage.style.display = 'none'; quickQuestions.style.display = 'none'; }
    
    addMessage(text, 'user');
    typingIndicator.classList.add('active');
    scrollToBottom();

    try {
        const response = await fetch("https://fathima4-saanvi-cyber-bot.hf.space/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: text })
        });

        if (!response.ok) throw new Error("Server Error");

        typingIndicator.classList.remove('active');

        // Check if response is a stream or a plain JSON object (for greetings)
        const contentType = response.headers.get("content-type");

        if (contentType && contentType.includes("application/json")) {
            // HANDLE INSTANT GREETINGS / CACHE
            const data = await response.json();
            addMessage(data.response, 'bot');
        } else {
            // HANDLE AI STREAMING
            const botBubble = createStreamingBubble();
            const textContainer = botBubble.querySelector('.message-bubble');
            textContainer.innerText = ""; 

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                textContainer.innerText += decoder.decode(value);
                scrollToBottom();
            }
        }

    } catch (error) {
        typingIndicator.classList.remove('active');
        addMessage("Connection error. Please try again in a moment!", 'bot');
        console.error(error);
    }
}

function createStreamingBubble() {
    const div = document.createElement('div');
    div.className = 'message bot';
    div.innerHTML = `<div class="message-avatar">${botAvatarSVG}</div><div class="message-content"><div class="message-bubble">...</div><div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div></div>`;
    messagesContainer.appendChild(div);
    scrollToBottom();
    return div;
}

function addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.innerHTML = `<div class="message-avatar">${sender === 'bot' ? botAvatarSVG : 'U'}</div><div class="message-content"><div class="message-bubble">${text}</div><div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div></div>`;
    messagesContainer.appendChild(div);
    messageCount++;
    scrollToBottom();
}

function scrollToBottom() { chatBody.scrollTop = chatBody.scrollHeight; }

document.addEventListener('DOMContentLoaded', init);