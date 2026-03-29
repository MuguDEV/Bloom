// AI Mood Coach - chat interface

const CoachModule = (() => {
  let initialized = false;
  let chatHistory = [];

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('coach');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <h2>AI Mood Coach 💬</h2>
        <div class="quick-prompts">
          <button class="quick-prompt">Why do I feel tired?</button>
          <button class="quick-prompt">Help me sleep better</button>
          <button class="quick-prompt">I'm feeling stressed</button>
          <button class="quick-prompt">Motivate me</button>
          <button class="quick-prompt">What should I eat today?</button>
          <button class="quick-prompt">How can I improve my mood score?</button>
        </div>
        <div class="chat-container">
          <div class="chat-messages" id="chatMessages"></div>
          <div class="chat-input-container">
            <input type="text" class="chat-input" id="chatInput" placeholder="Ask me anything..." aria-label="Chat input">
            <button class="btn" id="sendChatBtn">Send</button>
          </div>
        </div>
        <button class="btn btn-danger" id="clearChatBtn" style="margin-top: 1rem;">Clear Chat</button>
      </div>
    `;

    loadChatHistory();
    attachEventListeners();
  }

  function loadChatHistory() {
    chatHistory = getLS('bloom_chat_history', []);
    renderChatHistory();
  }

  function saveChatHistory() {
    setLS('bloom_chat_history', chatHistory);
  }

  function renderChatHistory() {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;

    messagesContainer.innerHTML = '';
    
    if (chatHistory.length === 0) {
      messagesContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">💬</div>
          <div class="empty-state-text">Start a conversation with your AI wellness coach</div>
        </div>
      `;
      return;
    }

    chatHistory.forEach(msg => {
      const messageDiv = document.createElement('div');
      messageDiv.className = `chat-message ${msg.role}`;
      
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      bubble.textContent = msg.content;
      
      messageDiv.appendChild(bubble);
      messagesContainer.appendChild(messageDiv);
    });

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function addMessage(role, content) {
    chatHistory.push({ role, content, timestamp: new Date().toISOString() });
    saveChatHistory();
    renderChatHistory();
  }

  function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;

    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message ai typing-indicator-container';
    typingDiv.innerHTML = `
      <div class="chat-bubble">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    return typingDiv;
  }

  async function sendMessage(userMessage) {
    const apiKey = localStorage.getItem('bloom_groq_key');
    
    if (!apiKey) {
      showAPIKeyBanner();
      const fallbackResponses = [
        "I'd love to help, but I need an API key to provide personalized guidance. Add your free Groq API key in Settings!",
        "To give you the best wellness advice, please add your API key in Profile & Settings.",
        "I'm here to support you! Just add your API key in Settings to unlock our conversation."
      ];
      addMessage('ai', fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)]);
      return;
    }

    // Add user message
    addMessage('user', userMessage);

    // Show typing indicator
    const typingIndicator = showTypingIndicator();

    try {
      const systemPrompt = buildSystemPrompt();
      
      // Build conversation context (last 10 messages)
      const conversationHistory = chatHistory.slice(-10).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const response = await callGroqAPI([
        { role: 'system', content: systemPrompt },
        ...conversationHistory
      ], {
        model: MODELS.fast,
        maxTokens: 400,
        temperature: 0.75
      });

      // Remove typing indicator
      if (typingIndicator && typingIndicator.parentNode) {
        typingIndicator.remove();
      }

      // Add AI response
      addMessage('ai', response);
    } catch (error) {
      // Remove typing indicator
      if (typingIndicator && typingIndicator.parentNode) {
        typingIndicator.remove();
      }

      showToast(handleAPIError(error));
      
      // Add fallback response
      const fallbackResponses = [
        "I'm having trouble connecting right now. Try taking a few deep breaths and checking back in a moment.",
        "Let me think... In the meantime, remember that small steps lead to big changes.",
        "I'm experiencing some technical difficulties. While I sort this out, consider journaling your thoughts."
      ];
      addMessage('ai', fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)]);
    }
  }

  function attachEventListeners() {
    // Quick prompts
    document.querySelectorAll('.quick-prompt').forEach(btn => {
      btn.addEventListener('click', () => {
        const message = btn.textContent;
        document.getElementById('chatInput').value = message;
        document.getElementById('sendChatBtn').click();
      });
    });

    // Send button
    const sendBtn = document.getElementById('sendChatBtn');
    const chatInput = document.getElementById('chatInput');
    
    if (sendBtn && chatInput) {
      sendBtn.addEventListener('click', () => {
        const message = chatInput.value.trim();
        if (message) {
          sendMessage(message);
          chatInput.value = '';
        }
      });

      // Enter key to send
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          sendBtn.click();
        }
      });
    }

    // Clear chat button
    const clearBtn = document.getElementById('clearChatBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        showModal('Clear all chat history? This cannot be undone.', () => {
          chatHistory = [];
          saveChatHistory();
          renderChatHistory();
          showToast('Chat history cleared');
        });
      });
    }
  }

  function refresh() {
    loadChatHistory();
  }

  return { init, refresh };
})();
