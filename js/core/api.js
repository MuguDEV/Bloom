// API utilities for Groq integration

// Default API key (always available as fallback)
const DEFAULT_API_KEY = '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';

// Two-model system for rate limit management
const MODELS = {
  primary: 'meta-llama/llama-4-scout-17b-16e-instruct', // 30K TPM, 500K TPD
  fast: 'llama-3.1-8b-instant'                          // 14.4K RPD
};

// Fallback tips when API unavailable
const FALLBACK_TIPS = [
  "Drink a glass of water right now — hydration affects mood more than most people realize.",
  "Take 3 slow deep breaths before your next task.",
  "A 10-minute walk outside can reset your mental state better than a break at your desk.",
  "Try to sleep and wake at the same time tomorrow — consistency beats duration.",
  "Eat something with protein in the next meal to stabilize your energy.",
  "Put your phone face-down for the next 30 minutes.",
  "Write down one thing you're looking forward to this week."
];

// Check if cache is valid
function isCacheValid(cacheKey, maxAgeHours = 24) {
  const cached = getLS(cacheKey, null);
  if (!cached || !cached.generatedAt) return false;
  
  const age = Date.now() - new Date(cached.generatedAt).getTime();
  const maxAge = maxAgeHours * 60 * 60 * 1000;
  return age < maxAge;
}

// Get cached response
function getCachedResponse(cacheKey) {
  const cached = getLS(cacheKey, null);
  return cached ? cached.data : null;
}

// Set cached response
function setCachedResponse(cacheKey, data) {
  setLS(cacheKey, {
    data: data,
    generatedAt: new Date().toISOString()
  });
}

// Check rate limit (minimum 2s between calls)
function checkRateLimit() {
  const lastCall = localStorage.getItem('bloom_last_api_call');
  if (lastCall) {
    const timeSinceLastCall = Date.now() - parseInt(lastCall);
    if (timeSinceLastCall < 2000) {
      const waitTime = Math.ceil((2000 - timeSinceLastCall) / 1000);
      throw new Error(`RATE_LIMIT_WAIT_${waitTime}`);
    }
  }
}

// Update last API call timestamp
function updateLastCallTimestamp() {
  localStorage.setItem('bloom_last_api_call', Date.now().toString());
}

async function callGroqAPI(messages, options = {}) {
  // Always use user's key if available, otherwise use default
  const userKey = localStorage.getItem('bloom_groq_key');
  const apiKey = userKey || DEFAULT_API_KEY;
  
  // Show one-time info message if using default key
  if (!userKey && !sessionStorage.getItem('bloom_default_key_info')) {
    sessionStorage.setItem('bloom_default_key_info', 'true');
    if (typeof showToast === 'function') {
      showToast('ℹ️ Using default API key. Add your own in Settings for better performance.');
    }
  }

  // Check rate limit
  checkRateLimit();

  const {
    temperature = 0.75,
    maxTokens = 400,
    model = MODELS.fast
  } = options;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        max_tokens: maxTokens
      })
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('INVALID_API_KEY');
      } else if (response.status === 429) {
        throw new Error('RATE_LIMIT');
      } else if (response.status >= 500) {
        throw new Error('SERVER_ERROR');
      } else {
        throw new Error('API_ERROR');
      }
    }

    const data = await response.json();
    
    // Update timestamp on successful call
    updateLastCallTimestamp();
    
    return data.choices[0].message.content;
    
  } catch (error) {
    if (error.message.startsWith('API_') || error.message.startsWith('INVALID_') || error.message.startsWith('RATE_') || error.message.startsWith('SERVER_')) {
      throw error;
    }
    throw new Error('NETWORK_ERROR');
  }
}

function buildSystemPrompt() {
  // Always get fresh profile data (Bug #7 fix)
  const profile = getProfile();
  const logs = getLogs().slice(-30);
  const tipFeedback = getLS('bloom_tip_feedback', []);
  const streak = getStreak();
  const levelInfo = getLevelInfo();
  const todayData = window.AppState?.todayData || {};
  
  const positivePatterns = tipFeedback.filter(f => f.helpful).map(f => f.type);
  const negativePatterns = tipFeedback.filter(f => !f.helpful).map(f => f.type);

  return `You are Bloom, a warm, science-backed AI wellness companion. 

USER PROFILE:
- Name: ${profile.name || 'User'}, Age: ${profile.age || 'unknown'}
- Physical: ${profile.weight}kg, ${profile.height}cm, Gender: ${profile.gender || 'not specified'}
- Diet: ${profile.diet}, Allergies: ${profile.allergies || 'none'}
- Goals: ${(profile.goals || []).join(', ') || 'not set'}
- Current level: ${levelInfo.title} (Level ${levelInfo.level}), Streak: ${streak} days

TODAY'S STATE:
- Mood: ${todayData.mood || 'not set'} (intensity ${todayData.intensity || 0}/5)
- Energy: ${todayData.energy || 0}/10, Pain: ${todayData.pain || 0}/10
- Habits completed: ${(todayData.habits || []).join(', ') || 'none yet'}
- Water: ${todayData.water || 0}/8 glasses
- Body tension zones: ${(todayData.bodyZones || []).join(', ') || 'none'}
- Journal: "${todayData.note || 'nothing written yet'}"

RECENT HISTORY (last ${Math.min(logs.length, 7)} days):
${JSON.stringify(logs.slice(-7))}

PERSONALIZATION:
- Advice types user found helpful: ${positivePatterns.join(', ') || 'learning...'}
- Advice types user did NOT find helpful: ${negativePatterns.join(', ') || 'none yet'}

TONE RULES:
- Warm but not overly cheerful. Grounded and real.
- Concise: max 150 words unless asked for more.
- Science-backed but never clinical or cold.
- Never repeat the same advice twice in a conversation.
- Never diagnose or prescribe medical treatment.
- Always personalize using the user's name and current data.
- If user seems distressed, acknowledge feelings FIRST before advice.`;
}

function handleAPIError(error) {
  // Handle rate limit wait messages
  if (error.message.startsWith('RATE_LIMIT_WAIT_')) {
    const seconds = error.message.split('_').pop();
    return `Please wait ${seconds} second${seconds > 1 ? 's' : ''} between AI requests.`;
  }
  
  const errorMessages = {
    'API_KEY_MISSING': 'No API key found. Please add your Groq API key in Profile & Settings.',
    'INVALID_API_KEY': 'Invalid API key. Please check your Groq API key in Profile & Settings.',
    'RATE_LIMIT': 'Rate limit reached — try again in 60 seconds.',
    'NETWORK_ERROR': 'No connection — AI features unavailable.',
    'SERVER_ERROR': 'Groq server error. Please try again in a moment.',
    'API_ERROR': 'API error occurred. Please try again.'
  };
  
  return errorMessages[error.message] || 'An unexpected error occurred. Please try again.';
}

// Get a random fallback tip
function getFallbackTip() {
  return FALLBACK_TIPS[Math.floor(Math.random() * FALLBACK_TIPS.length)];
}

// Show API key banner (once per session)
function showAPIKeyBanner() {
  if (sessionStorage.getItem('bloom_api_banner_shown')) return;
  
  // Check if user has their own key
  const hasUserKey = localStorage.getItem('bloom_groq_key');
  if (hasUserKey) return; // Don't show banner if user has their own key
  
  const banner = document.createElement('div');
  banner.className = 'api-key-banner';
  banner.innerHTML = `
    <span>💡 Using default API key. Add your own in ⚙️ Settings for unlimited access!</span>
    <button class="banner-close" aria-label="Close banner">✕</button>
  `;
  
  document.body.appendChild(banner);
  sessionStorage.setItem('bloom_api_banner_shown', 'true');
  
  banner.querySelector('.banner-close').addEventListener('click', () => {
    banner.remove();
  });
  
  // Auto-dismiss after 10 seconds
  setTimeout(() => {
    if (banner.parentNode) {
      banner.remove();
    }
  }, 10000);
}
