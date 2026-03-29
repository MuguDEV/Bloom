// Profile & Settings tab

const ProfileModule = (() => {
  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('profile');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <h2>Profile & Settings ⚙️</h2>
        
        <div class="form-group">
          <label>Name</label>
          <input type="text" id="profileName" placeholder="Your name">
        </div>
        
        <div class="form-group">
          <label>Age</label>
          <input type="number" id="profileAge" placeholder="Your age" min="1" max="120">
        </div>
        
        <div class="form-group">
          <label>Weight (kg)</label>
          <input type="number" id="profileWeight" placeholder="Weight" min="1" max="300" step="0.1">
        </div>
        
        <div class="form-group">
          <label>Height (cm)</label>
          <input type="number" id="profileHeight" placeholder="Height" min="50" max="250">
        </div>
        
        <div class="form-group">
          <label>Gender</label>
          <select id="profileGender">
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div class="form-group">
          <label>Dietary Preference</label>
          <select id="profileDiet">
            <option value="veg">Vegetarian</option>
            <option value="non-veg">Non-Vegetarian</option>
            <option value="vegan">Vegan</option>
          </select>
        </div>
        
        <div class="form-group">
          <label>Food Allergies</label>
          <input type="text" id="profileAllergies" placeholder="e.g., Nuts, Dairy, Gluten">
        </div>
        
        <div class="form-group">
          <label>Groq API Key <span id="apiKeyStatus"></span></label>
          <input type="password" id="groqApiKey" placeholder="Enter your Groq API key">
          <button class="btn btn-secondary" id="testApiBtn" style="margin-top: 0.75rem;">Test API Key</button>
        </div>
        
        <div class="bmi-card" id="profileBmiCard" style="display:none; margin-top:1.5rem;">
          <div class="bmi-value" id="profileBmiValue">--</div>
          <div class="bmi-category" id="profileBmiCategory">--</div>
          <div class="bmi-tip" id="profileBmiTip"></div>
        </div>
        
        <div class="form-group">
          <label style="display: flex; align-items: center; gap: 1rem;">
            <span>Dark Mode</span>
            <label class="toggle-switch">
              <input type="checkbox" id="darkModeToggle">
              <span class="toggle-slider"></span>
            </label>
          </label>
        </div>
        
        <div class="btn-group">
          <button class="btn" id="saveProfileBtn">Save Profile</button>
          <button class="btn btn-danger" id="resetDataBtn">Reset All Data</button>
        </div>
      </div>
    `;

    loadProfile();
    attachEventListeners();
  }

  function loadProfile() {
    const profile = getProfile();
    
    document.getElementById('profileName').value = profile.name || '';
    document.getElementById('profileAge').value = profile.age || '';
    document.getElementById('profileWeight').value = profile.weight || '';
    document.getElementById('profileHeight').value = profile.height || '';
    document.getElementById('profileGender').value = profile.gender || '';
    document.getElementById('profileDiet').value = profile.diet || 'veg';
    document.getElementById('profileAllergies').value = profile.allergies || '';
    
    const apiKey = localStorage.getItem('bloom_groq_key');
    if (apiKey) {
      document.getElementById('groqApiKey').value = apiKey;
      document.getElementById('apiKeyStatus').textContent = '✓';
      document.getElementById('apiKeyStatus').style.color = 'var(--sage)';
    }
    
    updateProfileBMI();
  }

  function updateProfileBMI() {
    const profile = getProfile();
    const bmi = calculateBMI(profile.weight, profile.height);
    const container = document.getElementById('profileBmiCard');
    
    if (!container) return;
    
    if (bmi) {
      const info = getBMICategory(bmi);
      container.style.display = 'block';
      container.className = 'bmi-card ' + info.class;
      document.getElementById('profileBmiValue').textContent = bmi;
      document.getElementById('profileBmiCategory').textContent = info.category;
      document.getElementById('profileBmiTip').textContent = info.tip;
    } else {
      container.style.display = 'none';
    }
  }

  function attachEventListeners() {
    // Save profile
    document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
      const profile = {
        name: document.getElementById('profileName').value,
        age: document.getElementById('profileAge').value,
        weight: document.getElementById('profileWeight').value,
        height: document.getElementById('profileHeight').value,
        gender: document.getElementById('profileGender').value,
        diet: document.getElementById('profileDiet').value,
        allergies: document.getElementById('profileAllergies').value,
        goals: getProfile().goals || []
      };
      
      setLS('bloom_profile', profile);
      
      const apiKey = document.getElementById('groqApiKey').value;
      if (apiKey) {
        localStorage.setItem('bloom_groq_key', apiKey);
      }
      
      updateProfileBMI();
      showToast('Profile saved successfully!');
      
      // Update greeting in Today tab
      if (typeof TodayModule !== 'undefined' && TodayModule.refresh) {
        TodayModule.refresh();
      }
    });

    // Test API key
    document.getElementById('testApiBtn')?.addEventListener('click', async () => {
      const btn = document.getElementById('testApiBtn');
      const statusEl = document.getElementById('apiKeyStatus');
      const apiKey = document.getElementById('groqApiKey').value;
      
      if (!apiKey) {
        showToast('Please enter an API key first');
        return;
      }
      
      localStorage.setItem('bloom_groq_key', apiKey);
      btn.disabled = true;
      btn.textContent = 'Testing...';
      
      try {
        await callGroqAPI([
          { role: 'user', content: 'Say "API key works!"' }
        ], { maxTokens: 50 });
        
        statusEl.textContent = '✓ Valid';
        statusEl.style.color = 'var(--sage)';
        showToast('API key is valid!');
      } catch (error) {
        statusEl.textContent = '✗ Invalid';
        statusEl.style.color = 'var(--rose)';
        showToast(handleAPIError(error));
      } finally {
        btn.disabled = false;
        btn.textContent = 'Test API Key';
      }
    });

    // Reset data
    document.getElementById('resetDataBtn')?.addEventListener('click', () => {
      showModal('Are you sure you want to reset all data? This cannot be undone.', () => {
        localStorage.clear();
        showToast('All data has been reset');
        setTimeout(() => location.reload(), 1000);
      });
    });

    // Dark mode toggle
    initThemeToggle();
    
    // Update BMI on weight/height change
    document.getElementById('profileWeight')?.addEventListener('input', updateProfileBMI);
    document.getElementById('profileHeight')?.addEventListener('input', updateProfileBMI);
  }

  function refresh() {
    loadProfile();
  }

  return { init, refresh };
})();
