// ============================
// Asterism · 天璇 Merak
// 前端交互逻辑
// ============================

const idleScreen = document.getElementById('idle-screen');
const chatScreen = document.getElementById('chat-screen');
const messagesDiv = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const btnNew = document.querySelector('.btn-new');

let chatHistory = [];

// 获取当前时间戳
function getTimestamp() {
    const now = new Date();
    const M = now.getMonth() + 1;
    const D = now.getDate();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    return M + ' / ' + D + ' / ' + h + ' : ' + m + ' : ' + s;
}

// 添加用户消息气泡
function addUserMessage(text) {
    const bubble = document.createElement('div');
    bubble.className = 'msg-user';
    bubble.textContent = text;
    messagesDiv.appendChild(bubble);
    scrollToBottom();
}

// 添加模型回复
function addBotMessage(text) {
    const wrapper = document.createElement('div');
    wrapper.className = 'msg-bot-wrapper';

    const header = document.createElement('div');
    header.className = 'msg-bot-header';

    const name = document.createElement('span');
    name.className = 'msg-bot-name';
    name.textContent = '天璇  Merak';

    const time = document.createElement('span');
    time.className = 'msg-bot-time';
    time.textContent = getTimestamp();

    header.appendChild(name);
    header.appendChild(time);

    const body = document.createElement('div');
    body.className = 'msg-bot-text';

    // 按段落分割
    const paragraphs = text.split('\n\n');
    paragraphs.forEach(function(para) {
        if (para.trim()) {
            const p = document.createElement('p');
            p.textContent = para.trim();
            body.appendChild(p);
        }
    });

    wrapper.appendChild(header);
    wrapper.appendChild(body);
    messagesDiv.appendChild(wrapper);
    scrollToBottom();
}

// 显示打字中动画
function showTyping() {
    const wrapper = document.createElement('div');
    wrapper.className = 'msg-bot-wrapper';
    wrapper.id = 'typing-wrapper';

    const header = document.createElement('div');
    header.className = 'msg-bot-header';

    const name = document.createElement('span');
    name.className = 'msg-bot-name';
    name.textContent = '天璇  Merak';

    header.appendChild(name);

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';

    wrapper.appendChild(header);
    wrapper.appendChild(indicator);
    messagesDiv.appendChild(wrapper);
    scrollToBottom();
}

// 移除打字中动画
function removeTyping() {
    const el = document.getElementById('typing-wrapper');
    if (el) el.remove();
}

// 自动滚到底部
function scrollToBottom() {
    chatScreen.scrollTop = chatScreen.scrollHeight;
}

// 切换到对话流界面
function switchToChat() {
    idleScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');
}

// 发送消息
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // 切换界面
    switchToChat();

    // 显示用户消息
    addUserMessage(text);
    userInput.value = '';

    // 禁用发送按钮
    sendBtn.disabled = true;

    // 记录到历史
    chatHistory.push({ role: 'user', content: text });

    // 显示打字动画
    showTyping();

    try {
        // 调用后端 API
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: chatHistory })
        });

        const data = await response.json();

        // 移除打字动画
        removeTyping();

        if (data.reply) {
            // 显示模型回复
            addBotMessage(data.reply);
            // 记录到历史
            chatHistory.push({ role: 'assistant', content: data.reply });
        } else if (data.error) {
            addBotMessage('系统故障：' + data.error);
        }
    } catch (err) {
        removeTyping();
        addBotMessage('网络连接失败，请检查网络后重试。');
    }

    // 恢复发送按钮
    sendBtn.disabled = false;
    userInput.focus();
}

// 新建对话
function newChat() {
    chatHistory = [];
    messagesDiv.innerHTML = '';
    chatScreen.classList.add('hidden');
    idleScreen.classList.remove('hidden');
    userInput.value = '';
}

// 事件绑定
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        sendMessage();
    }
});

btnNew.addEventListener('click', newChat);
