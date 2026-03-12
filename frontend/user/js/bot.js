// =============================================
//  bot.js — Sakha AI  |  OpenRouter
// =============================================

// 🔑 YOUR OPENROUTER API KEY
const apiKey = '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';
const model  = 'google/gemini-2.0-flash-001';

let conversation = [];
let isLoading    = false;

// ── Grab elements directly (script is at bottom of <body>, DOM is ready) ──
const statusBadge  = document.getElementById('status-badge');
const statusDot    = document.getElementById('status-dot');
const statusLabel  = document.getElementById('status-label');
const onlineRing   = document.getElementById('online-ring');
const botStatusTxt = document.getElementById('bot-status-text');
const sendBtn      = document.getElementById('sendBtn');
const msgInput     = document.getElementById('messageInput');
const container    = document.getElementById('messageContainer');

// ── Activate UI ────────────────────────────
sendBtn.disabled = false;
if (statusDot)    statusDot.classList.add('active');
if (statusLabel)  statusLabel.textContent = 'Online';
if (statusBadge)  statusBadge.className   = 's-badge s-online';
if (onlineRing)   onlineRing.classList.add('online');
if (botStatusTxt) {
  botStatusTxt.textContent = 'Online · Ready to chat';
  botStatusTxt.classList.add('online-text');
}

// ── Helpers ────────────────────────────────
function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function removeWelcome() {
  const w = document.getElementById('welcome-msg');
  if (w) w.remove();
}

function scrollBottom() {
  setTimeout(() => { container.scrollTop = container.scrollHeight; }, 80);
}

// ── Markdown-lite formatter ─────────────────
function formatText(text) {
  return text
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/`([^`]+)`/g,        '<code>$1</code>')
    .replace(/\*\*(.*?)\*\*/g,    '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,        '<em>$1</em>')
    .replace(/\n/g,               '<br>');
}

// ── Render message ──────────────────────────
function addMessage(role, text, isError = false) {
  removeWelcome();

  const row = document.createElement('div');
  row.className = `message-row ${role}`;

  const avatarIcon = role === 'bot'
    ? `<i class="bi bi-robot"></i>`
    : `<i class="bi bi-person-fill"></i>`;

  row.innerHTML = `
    ${role === 'bot' ? `<div class="msg-avatar">${avatarIcon}</div>` : ''}
    <div class="msg-content">
      <div class="msg-bubble ${isError ? 'error-bubble' : ''}">${formatText(text)}</div>
      <div class="msg-time">${getTime()}</div>
    </div>
    ${role === 'user' ? `<div class="msg-avatar">${avatarIcon}</div>` : ''}
  `;

  container.appendChild(row);
  scrollBottom();
}

// ── Typing indicator ────────────────────────
function showTyping() {
  removeWelcome();
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.id = 'typing-row';
  row.innerHTML = `
    <div class="msg-avatar"><i class="bi bi-robot"></i></div>
    <div class="msg-content">
      <div class="msg-bubble">
        <div class="typing-dots"><span></span><span></span><span></span></div>
      </div>
    </div>
  `;
  container.appendChild(row);
  scrollBottom();
  if (botStatusTxt) botStatusTxt.textContent = 'Typing…';
}

function removeTyping() {
  const t = document.getElementById('typing-row');
  if (t) t.remove();
  if (botStatusTxt) botStatusTxt.textContent = 'Online · Ready to chat';
}

// ── Send message ────────────────────────────
async function sendMessage() {
  const text = msgInput.value.trim();
  if (!text || isLoading) return;

  msgInput.value   = '';
  isLoading        = true;
  sendBtn.disabled = true;

  addMessage('user', text);
  conversation.push({ role: 'user', content: text });
  showTyping();

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer':  window.location.href,
        'X-Title':       'Sakha AI'
      },
      body: JSON.stringify({ model, messages: conversation })
    });

    removeTyping();

    if (!res.ok) {
      const err = await res.json();
      addMessage('bot', `⚠️ ${err?.error?.message || 'API error ' + res.status}`, true);
    } else {
      const data  = await res.json();
      const reply = data?.choices?.[0]?.message?.content || 'No response received.';
      conversation.push({ role: 'assistant', content: reply });
      addMessage('bot', reply);
    }

  } catch (e) {
    removeTyping();
    addMessage('bot', `⚠️ Network error: ${e.message}`, true);
  }

  isLoading        = false;
  sendBtn.disabled = false;
  msgInput.focus();
}

// ── Clear chat ──────────────────────────────
function clearChat() {
  conversation = [];
  container.innerHTML = `
    <div class="welcome-state" id="welcome-msg">
      <div class="welcome-orb">
        <i class="bi bi-robot"></i>
        <div class="orb-ring r1"></div>
        <div class="orb-ring r2"></div>
        <div class="orb-ring r3"></div>
      </div>
      <h4>Fresh start! ✨</h4>
      <p>What's on your mind today?</p>
    </div>
  `;
}

// ── Chip handler ────────────────────────────
function useChip(el) {
  msgInput.value = el.textContent.trim();
  msgInput.focus();
}

// ── Event listeners ─────────────────────────
sendBtn.addEventListener('click', sendMessage);

msgInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') sendMessage();
});

document.querySelectorAll('.q-chip, .w-chip').forEach(chip => {
  chip.addEventListener('click', function () {
    msgInput.value = this.textContent.trim();
    msgInput.focus();
  });
});