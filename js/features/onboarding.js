// Onboarding flow for first-time users

const OnboardingModule = (() => {
  let currentStep = 0;
  const totalSteps = 5;

  function shouldShowOnboarding() {
    const profile = getProfile();
    const onboardingDone = getLS('bloom_onboarding_done', false);
    
    // Show onboarding if not done AND profile is empty
    return !onboardingDone && !profile.name;
  }

  function init() {
    if (!shouldShowOnboarding()) return;

    // Create onboarding overlay
    const overlay = document.createElement('div');
    overlay.id = 'onboarding-overlay';
    overlay.className = 'onboarding-overlay';
    overlay.innerHTML = `
      <div class="onboarding-container">
        <div class="onboarding-progress">
          <div class="progress-dots">
            ${Array.from({ length: totalSteps }, (_, i) => 
              `<div class="progress-dot ${i === 0 ? 'active' : ''}" data-step="${i}"></div>`
            ).join('')}
          </div>
        </div>
        
        <div class="onboarding-content" id="onboardingContent">
          <!-- Steps will be rendered here -->
        </div>
        
        <div class="onboarding-actions">
          <button class="btn btn-secondary" id="onboardingBack" style="display: none;">Back</button>
          <button class="btn btn-secondary" id="onboardingSkip">Skip</button>
          <button class="btn" id="onboardingNext">Next</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    renderStep(0);
    attachEventListeners();
  }

  function renderStep(step) {
    currentStep = step;
    const content = document.getElementById('onboardingContent');
    const backBtn = document.getElementById('onboardingBack');
    const nextBtn = document.getElementById('onboardingNext');
    const skipBtn = document.getElementById('onboardingSkip');

    // Update progress dots
    document.querySelectorAll('.progress-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === step);
      dot.classList.toggle('completed', i < step);
    });

    // Show/hide back button
    backBtn.style.display = step > 0 ? 'inline-block' : 'none';
    
    // Update next button text
    nextBtn.textContent = step === totalSteps - 1 ? 'Start My Journey' : 'Next';
    
    // Hide skip on last step
    skipBtn.style.display = step === totalSteps - 1 ? 'none' : 'inline-block';

    // Render step content
    const steps = [
      renderWelcomeStep,
      renderNameStep,
      renderGoalStep,
      renderDietStep,
      renderDetailsStep
    ];

    if (steps[step]) {
      content.innerHTML = steps[step]();
      
      // Add event listeners for step-specific elements
      if (step === 2) attachGoalChipListeners();
    }
  }

  function renderWelcomeStep() {
    return `
      <div class="onboarding-step welcome-step">
        <div class="onboarding-icon">🌸</div>
        <h2>Welcome to Bloom</h2>
        <p>Your personal AI wellness companion</p>
        <div class="welcome-features">
          <div class="welcome-feature">
            <span class="feature-icon">📊</span>
            <span>Track your daily wellness</span>
          </div>
          <div class="welcome-feature">
            <span class="feature-icon">🤖</span>
            <span>Get AI-powered insights</span>
          </div>
          <div class="welcome-feature">
            <span class="feature-icon">🎯</span>
            <span>Build healthy habits</span>
          </div>
          <div class="welcome-feature">
            <span class="feature-icon">🌱</span>
            <span>Watch yourself grow</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderNameStep() {
    const profile = getProfile();
    return `
      <div class="onboarding-step">
        <div class="onboarding-icon">👋</div>
        <h2>What should I call you?</h2>
        <p>Let's personalize your experience</p>
        <div class="form-group">
          <input type="text" id="onboardingName" class="onboarding-input" 
                 placeholder="Enter your name" value="${profile.name || ''}" 
                 autofocus aria-label="Your name">
        </div>
      </div>
    `;
  }

  function renderGoalStep() {
    const profile = getProfile();
    const savedGoals = profile.goals || [];
    
    return `
      <div class="onboarding-step">
        <div class="onboarding-icon">🎯</div>
        <h2>What's one thing you want to feel more of?</h2>
        <p>Choose what matters most to you (select multiple)</p>
        <div class="onboarding-goals">
          <div class="goal-chip ${savedGoals.includes('Energy') ? 'active' : ''}" data-goal="Energy">
            <span class="goal-emoji">⚡</span>
            <span>Energy</span>
          </div>
          <div class="goal-chip ${savedGoals.includes('Peace') ? 'active' : ''}" data-goal="Peace">
            <span class="goal-emoji">🕊️</span>
            <span>Peace</span>
          </div>
          <div class="goal-chip ${savedGoals.includes('Joy') ? 'active' : ''}" data-goal="Joy">
            <span class="goal-emoji">😊</span>
            <span>Joy</span>
          </div>
          <div class="goal-chip ${savedGoals.includes('Strength') ? 'active' : ''}" data-goal="Strength">
            <span class="goal-emoji">💪</span>
            <span>Strength</span>
          </div>
          <div class="goal-chip ${savedGoals.includes('Clarity') ? 'active' : ''}" data-goal="Clarity">
            <span class="goal-emoji">🧠</span>
            <span>Clarity</span>
          </div>
          <div class="goal-chip ${savedGoals.includes('Balance') ? 'active' : ''}" data-goal="Balance">
            <span class="goal-emoji">⚖️</span>
            <span>Balance</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderDietStep() {
    const profile = getProfile();
    return `
      <div class="onboarding-step">
        <div class="onboarding-icon">🍽️</div>
        <h2>Any foods or diets to be aware of?</h2>
        <p>This helps us personalize meal and snack recommendations</p>
        <div class="form-group">
          <label>Dietary Preference</label>
          <select id="onboardingDiet" class="onboarding-select">
            <option value="veg" ${profile.diet === 'veg' ? 'selected' : ''}>Vegetarian</option>
            <option value="non-veg" ${profile.diet === 'non-veg' ? 'selected' : ''}>Non-Vegetarian</option>
            <option value="vegan" ${profile.diet === 'vegan' ? 'selected' : ''}>Vegan</option>
          </select>
        </div>
        <div class="form-group">
          <label>Food Allergies (optional)</label>
          <input type="text" id="onboardingAllergies" class="onboarding-input" 
                 placeholder="e.g., Nuts, Dairy, Gluten" value="${profile.allergies || ''}"
                 aria-label="Food allergies">
        </div>
      </div>
    `;
  }

  function renderDetailsStep() {
    const profile = getProfile();
    return `
      <div class="onboarding-step">
        <div class="onboarding-icon">📋</div>
        <h2>A few quick details</h2>
        <p>This helps us calculate your BMI and personalize recommendations</p>
        <div class="onboarding-form-grid">
          <div class="form-group">
            <label>Age</label>
            <input type="number" id="onboardingAge" class="onboarding-input" 
                   placeholder="25" min="1" max="120" value="${profile.age || ''}"
                   aria-label="Your age">
          </div>
          <div class="form-group">
            <label>Gender</label>
            <select id="onboardingGender" class="onboarding-select">
              <option value="">Select</option>
              <option value="male" ${profile.gender === 'male' ? 'selected' : ''}>Male</option>
              <option value="female" ${profile.gender === 'female' ? 'selected' : ''}>Female</option>
              <option value="other" ${profile.gender === 'other' ? 'selected' : ''}>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Weight (kg)</label>
            <input type="number" id="onboardingWeight" class="onboarding-input" 
                   placeholder="70" min="1" max="300" step="0.1" value="${profile.weight || ''}"
                   aria-label="Your weight in kilograms">
          </div>
          <div class="form-group">
            <label>Height (cm)</label>
            <input type="number" id="onboardingHeight" class="onboarding-input" 
                   placeholder="175" min="50" max="250" value="${profile.height || ''}"
                   aria-label="Your height in centimeters">
          </div>
        </div>
        <p class="onboarding-note">💡 You can always update these details later in Settings</p>
      </div>
    `;
  }

  function attachGoalChipListeners() {
    document.querySelectorAll('.onboarding-goals .goal-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('active');
      });
    });
  }

  function attachEventListeners() {
    const nextBtn = document.getElementById('onboardingNext');
    const backBtn = document.getElementById('onboardingBack');
    const skipBtn = document.getElementById('onboardingSkip');

    nextBtn.addEventListener('click', handleNext);
    backBtn.addEventListener('click', handleBack);
    skipBtn.addEventListener('click', handleSkip);

    // Enter key to advance
    document.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && document.getElementById('onboarding-overlay')) {
        handleNext();
      }
    });
  }

  function handleNext() {
    // Save current step data
    saveStepData(currentStep);

    if (currentStep < totalSteps - 1) {
      renderStep(currentStep + 1);
    } else {
      // Final step - complete onboarding
      completeOnboarding();
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      renderStep(currentStep - 1);
    }
  }

  function handleSkip() {
    showModal('Skip onboarding? You can always set up your profile later in Settings.', () => {
      completeOnboarding();
    });
  }

  function saveStepData(step) {
    const profile = getProfile();

    switch(step) {
      case 1: // Name
        const name = document.getElementById('onboardingName')?.value.trim();
        if (name) profile.name = name;
        break;

      case 2: // Goals
        const selectedGoals = Array.from(document.querySelectorAll('.onboarding-goals .goal-chip.active'))
          .map(chip => chip.dataset.goal);
        profile.goals = selectedGoals;
        break;

      case 3: // Diet
        profile.diet = document.getElementById('onboardingDiet')?.value || 'veg';
        profile.allergies = document.getElementById('onboardingAllergies')?.value.trim() || '';
        break;

      case 4: // Details
        profile.age = document.getElementById('onboardingAge')?.value || '';
        profile.gender = document.getElementById('onboardingGender')?.value || '';
        profile.weight = document.getElementById('onboardingWeight')?.value || '';
        profile.height = document.getElementById('onboardingHeight')?.value || '';
        break;
    }

    setLS('bloom_profile', profile);
  }

  function completeOnboarding() {
    // Save final step data
    saveStepData(currentStep);

    // Mark onboarding as complete
    setLS('bloom_onboarding_done', true);

    // Remove overlay with animation
    const overlay = document.getElementById('onboarding-overlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.remove();
        
        // Show welcome message
        const profile = getProfile();
        const name = profile.name || 'there';
        showToast(`Welcome to Bloom, ${name}! 🌸`);
        
        // Trigger confetti
        showConfetti();
        
        // Refresh Today tab to show personalized greeting
        if (TodayModule && TodayModule.refresh) {
          TodayModule.refresh();
        }
      }, 500);
    }
  }

  return { init, shouldShowOnboarding };
})();
