// Today tab feature module

const HABITS = [
  { id: 'walk', label: 'Walk 🚶', desc: '30 min walk', xp: 20 },
  { id: 'water', label: 'Water 💧', desc: '8 glasses', xp: 15 },
  { id: 'yoga', label: 'Yoga 🧘', desc: '20 min session', xp: 25 },
  { id: 'sleep', label: 'Sleep 🛌', desc: '7-8 hours', xp: 20 },
  { id: 'exercise', label: 'Exercise 🏃', desc: 'Workout session', xp: 30 },
  { id: 'fruits', label: 'Fruits 🍎', desc: '2-3 servings', xp: 15 },
  { id: 'meditation', label: 'Meditation 🕯️', desc: '10 min practice', xp: 25 },
  { id: 'nojunk', label: 'No Junk Food 🚫', desc: 'Healthy eating', xp: 20 }
];

const INTENSITY_LABELS = ['Mild', 'Moderate', 'Strong', 'Intense', 'Overwhelming'];

const TodayModule = (() => {
  let initialized = false;

  function updateGreeting() {
    const hour = new Date().getHours();
    const profile = getProfile();
    const name = profile.name || 'there';
    let greeting = 'Good day';
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 18) greeting = 'Good afternoon';
    else greeting = 'Good evening';
    
    const greetingEl = document.getElementById('greeting');
    if (greetingEl) {
      greetingEl.textContent = `${greeting}, ${name}!`;
    }
  }

  function updateDateDisplay() {
    const dateEl = document.getElementById('dateDisplay');
    if (dateEl) {
      dateEl.textContent = formatDate(new Date().toISOString().split('T')[0]);
    }
  }

  function updateBMIDisplay() {
    const profile = getProfile();
    const bmi = calculateBMI(profile.weight, profile.height);
    const container = document.getElementById('bmiCard');
    
    if (!container) return;
    
    if (bmi) {
      const info = getBMICategory(bmi);
      container.style.display = 'block';
      container.className = 'bmi-card ' + info.class;
      document.getElementById('bmiValue').textContent = bmi;
      document.getElementById('bmiCategory').textContent = info.category;
      document.getElementById('bmiTip').textContent = info.tip;
    } else {
      container.style.display = 'none';
    }
  }

  function updateXPDisplay() {
    let xp = 0;
    window.AppState.todayData.habits.forEach(habitId => {
      const habit = HABITS.find(h => h.id === habitId);
      if (habit) xp += habit.xp;
    });
    const xpEl = document.getElementById('xpEarned');
    if (xpEl) {
      xpEl.textContent = `${xp} XP earned today`;
    }
  }

  function loadTodayData() {
    const today = new Date().toISOString().split('T')[0];
    const logs = getLogs();
    const todayLog = logs.find(l => l.date === today);
    
    if (todayLog) {
      window.AppState.todayData = {
        mood: todayLog.mood,
        intensity: todayLog.intensity,
        habits: [...todayLog.habits],
        water: todayLog.water,
        energy: todayLog.energy,
        pain: todayLog.pain,
        note: todayLog.note,
        aiTip: todayLog.aiTip || '',
        moodWheel: todayLog.moodWheel || null,
        bodyZones: todayLog.bodyZones || [],
        sleep: todayLog.sleep || null
      };
      
      // Restore mood selection
      document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.mood === window.AppState.todayData.mood);
      });
      
      // Restore intensity
      const intensitySlider = document.getElementById('intensitySlider');
      const intensityLabel = document.getElementById('intensityLabel');
      if (intensitySlider && intensityLabel) {
        intensitySlider.value = window.AppState.todayData.intensity;
        intensityLabel.textContent = INTENSITY_LABELS[window.AppState.todayData.intensity - 1];
      }
      
      // Restore habits - Bug #4 fix: match by habit ID, not index
      document.querySelectorAll('.habit-item').forEach(item => {
        const habitId = item.dataset.habitId;
        item.classList.toggle('checked', window.AppState.todayData.habits.includes(habitId));
      });
      
      // Restore water - Bug #5 fix: sequential filling
      const glasses = document.querySelectorAll('.water-glass');
      glasses.forEach((glass, i) => {
        glass.classList.toggle('filled', i < window.AppState.todayData.water);
      });
      const waterCounter = document.getElementById('waterCounter');
      if (waterCounter) {
        waterCounter.textContent = `${window.AppState.todayData.water} / 8 glasses`;
      }
      
      // Restore journal
      const journalNote = document.getElementById('journalNote');
      const charCount = document.getElementById('charCount');
      if (journalNote && charCount) {
        journalNote.value = window.AppState.todayData.note;
        charCount.textContent = window.AppState.todayData.note.length;
      }
      
      // Restore energy/pain
      const energySlider = document.getElementById('energySlider');
      const energyValue = document.getElementById('energyValue');
      if (energySlider && energyValue) {
        energySlider.value = window.AppState.todayData.energy;
        energyValue.textContent = window.AppState.todayData.energy;
      }
      
      const painSlider = document.getElementById('painSlider');
      const painValue = document.getElementById('painValue');
      if (painSlider && painValue) {
        painSlider.value = window.AppState.todayData.pain;
        painValue.textContent = window.AppState.todayData.pain;
      }
      
      // Restore AI tip
      if (window.AppState.todayData.aiTip) {
        const tipContainer = document.getElementById('aiTipContainer');
        if (tipContainer) {
          tipContainer.innerHTML = `<div class="ai-tip-box">${window.AppState.todayData.aiTip}</div>`;
        }
      }
    }
    
    updateXPDisplay();
  }

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('today');
    if (!container) return;

    // Render Today tab HTML
    container.innerHTML = `
      <div class="card stagger">
        <div class="greeting" id="greeting">Good day!</div>
        <div class="date-display" id="dateDisplay"></div>
        <div class="bmi-card" id="bmiCard" style="display:none;">
          <div class="bmi-value" id="bmiValue">--</div>
          <div class="bmi-category" id="bmiCategory">--</div>
          <div class="bmi-tip" id="bmiTip"></div>
        </div>
      </div>

      <div class="card stagger">
        <h2>How are you feeling today?</h2>
        <div class="mood-selector">
          <button class="mood-btn" data-mood="happy" aria-label="Happy mood">😊<span>Happy</span></button>
          <button class="mood-btn" data-mood="stressed" aria-label="Stressed mood">😫<span>Stressed</span></button>
          <button class="mood-btn" data-mood="tired" aria-label="Tired mood">😴<span>Tired</span></button>
          <button class="mood-btn" data-mood="sad" aria-label="Sad mood">😔<span>Sad</span></button>
          <button class="mood-btn" data-mood="anxious" aria-label="Anxious mood">😰<span>Anxious</span></button>
          <button class="mood-btn" data-mood="energetic" aria-label="Energetic mood">⚡<span>Energetic</span></button>
        </div>

        <div class="slider-group">
          <label>
            <span>Mood Intensity</span>
            <span class="intensity-label" id="intensityLabel">Moderate</span>
          </label>
          <input type="range" id="intensitySlider" min="1" max="5" value="3" aria-label="Mood intensity slider">
          <div class="intensity-labels">
            <span>Mild</span>
            <span>Moderate</span>
            <span>Strong</span>
            <span>Intense</span>
            <span>Overwhelming</span>
          </div>
        </div>
      </div>

      <div class="card stagger">
        <h2>Daily Habits</h2>
        <div class="habit-list" id="habitList"></div>
      </div>

      <div class="card stagger">
        <h2>Water Intake</h2>
        <div class="water-section">
          <div class="water-tracker" id="waterTracker"></div>
          <div class="water-counter" id="waterCounter">0 / 8 glasses</div>
        </div>
      </div>

      <div class="card stagger">
        <h2>Daily Journal</h2>
        <textarea id="journalNote" placeholder="How was your day? Any thoughts or reflections..." maxlength="500" aria-label="Daily journal"></textarea>
        <div class="char-counter"><span id="charCount">0</span> / 500</div>
      </div>

      <div class="card stagger" id="sleepTrackerCard"></div>

      <div class="card stagger">
        <div class="slider-group">
          <label>
            <span>Energy Level</span>
            <span id="energyValue">5</span>/10
          </label>
          <input type="range" id="energySlider" min="1" max="10" value="5" aria-label="Energy level slider">
        </div>
        <div class="slider-group">
          <label>
            <span>Pain Level</span>
            <span id="painValue">1</span>/10
          </label>
          <input type="range" id="painSlider" min="1" max="10" value="1" aria-label="Pain level slider">
        </div>
      </div>

      <div class="card stagger">
        <div class="xp-earned" id="xpEarned">0 XP earned today</div>
        <div class="btn-group">
          <button class="btn" id="getAiTipBtn">Get AI Tip</button>
          <button class="btn btn-secondary" id="breathingExerciseBtn">🧘 Breathing Exercise</button>
          <button class="btn btn-secondary" id="saveTodayBtn">Save Today's Entry</button>
        </div>
        <div id="aiTipContainer"></div>
      </div>
    `;

    // Initialize components
    updateGreeting();
    updateDateDisplay();
    updateBMIDisplay();
    
    // Initialize sleep tracker widget
    if (typeof SleepTrackerWidget !== 'undefined') {
      SleepTrackerWidget.render('sleepTrackerCard');
    }

    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        window.AppState.todayData.mood = btn.dataset.mood;
        
        // Show breathing exercise for stressed/anxious moods
        if ((btn.dataset.mood === 'stressed' || btn.dataset.mood === 'anxious') && typeof BreathingExercise !== 'undefined') {
          setTimeout(() => {
            if (confirm('Would you like to try a quick breathing exercise to help calm down?')) {
              BreathingExercise.show();
            }
          }, 500);
        }
      });
    });

    // Intensity slider
    const intensitySlider = document.getElementById('intensitySlider');
    const intensityLabel = document.getElementById('intensityLabel');
    if (intensitySlider && intensityLabel) {
      intensitySlider.addEventListener('input', () => {
        const val = parseInt(intensitySlider.value);
        window.AppState.todayData.intensity = val;
        intensityLabel.textContent = INTENSITY_LABELS[val - 1];
      });
    }

    // Render habits - Bug #4 fix: use data-habit-id
    const habitList = document.getElementById('habitList');
    if (habitList) {
      HABITS.forEach(habit => {
        const item = document.createElement('div');
        item.className = 'habit-item';
        item.dataset.habitId = habit.id;
        item.innerHTML = `
          <div class="habit-checkbox"></div>
          <div class="habit-info">
            <div class="habit-label">${habit.label}</div>
            <div class="habit-desc">${habit.desc}</div>
          </div>
          <div class="habit-xp">+${habit.xp} XP</div>
        `;
        item.addEventListener('click', () => {
          item.classList.toggle('checked');
          if (item.classList.contains('checked')) {
            if (!window.AppState.todayData.habits.includes(habit.id)) {
              window.AppState.todayData.habits.push(habit.id);
              // Dispatch event for garden module
              document.dispatchEvent(new CustomEvent('bloom:activity:habit', { 
                detail: { habitId: habit.id, xp: habit.xp } 
              }));
            }
          } else {
            window.AppState.todayData.habits = window.AppState.todayData.habits.filter(h => h !== habit.id);
          }
          updateXPDisplay();
        });
        habitList.appendChild(item);
      });
    }

    // Water tracker - Bug #5 fix: sequential filling
    const waterTracker = document.getElementById('waterTracker');
    if (waterTracker) {
      for (let i = 0; i < 8; i++) {
        const glass = document.createElement('div');
        glass.className = 'water-glass';
        glass.dataset.index = i;
        glass.addEventListener('click', () => {
          const clickedIndex = parseInt(glass.dataset.index);
          const glasses = document.querySelectorAll('.water-glass');
          
          // If clicking an already filled glass, unfill from that point onwards
          if (glass.classList.contains('filled')) {
            glasses.forEach((g, idx) => {
              if (idx >= clickedIndex) {
                g.classList.remove('filled');
              }
            });
            window.AppState.todayData.water = clickedIndex;
          } else {
            // Fill up to and including clicked glass
            glasses.forEach((g, idx) => {
              if (idx <= clickedIndex) {
                g.classList.add('filled');
              }
            });
            window.AppState.todayData.water = clickedIndex + 1;
            
            // Dispatch event for garden module when reaching 8 glasses
            if (clickedIndex + 1 >= 8) {
              document.dispatchEvent(new CustomEvent('bloom:activity:water', { 
                detail: { glasses: 8 } 
              }));
            }
          }
          
          const waterCounter = document.getElementById('waterCounter');
          if (waterCounter) {
            waterCounter.textContent = `${window.AppState.todayData.water} / 8 glasses`;
          }
        });
        waterTracker.appendChild(glass);
      }
    }

    // Journal
    const journalNote = document.getElementById('journalNote');
    const charCount = document.getElementById('charCount');
    if (journalNote && charCount) {
      journalNote.addEventListener('input', () => {
        window.AppState.todayData.note = journalNote.value;
        charCount.textContent = journalNote.value.length;
      });
    }

    // Energy slider
    const energySlider = document.getElementById('energySlider');
    const energyValue = document.getElementById('energyValue');
    if (energySlider && energyValue) {
      energySlider.addEventListener('input', () => {
        window.AppState.todayData.energy = parseInt(energySlider.value);
        energyValue.textContent = window.AppState.todayData.energy;
      });
    }

    // Pain slider
    const painSlider = document.getElementById('painSlider');
    const painValue = document.getElementById('painValue');
    if (painSlider && painValue) {
      painSlider.addEventListener('input', () => {
        window.AppState.todayData.pain = parseInt(painSlider.value);
        painValue.textContent = window.AppState.todayData.pain;
      });
    }

    // Get AI Tip button - Bug #6 fix: proper error handling
    const getAiTipBtn = document.getElementById('getAiTipBtn');
    if (getAiTipBtn) {
      getAiTipBtn.addEventListener('click', async () => {
        const apiKey = localStorage.getItem('bloom_groq_key');
        
        // Check for API key first
        if (!apiKey) {
          showAPIKeyBanner();
          window.AppState.todayData.aiTip = getFallbackTip();
          const tipContainer = document.getElementById('aiTipContainer');
          if (tipContainer) {
            tipContainer.innerHTML = `<div class="ai-tip-box">${window.AppState.todayData.aiTip}</div>`;
          }
          return;
        }
        
        // Check cache first (24h)
        const today = new Date().toISOString().split('T')[0];
        const cacheKey = `bloom_tip_cache_${today}`;
        
        if (isCacheValid(cacheKey, 24)) {
          const cachedTip = getCachedResponse(cacheKey);
          window.AppState.todayData.aiTip = cachedTip;
          const tipContainer = document.getElementById('aiTipContainer');
          if (tipContainer) {
            tipContainer.innerHTML = `<div class="ai-tip-box">${cachedTip}</div>`;
          }
          showToast('Tip loaded from cache');
          return;
        }
        
        getAiTipBtn.disabled = true;
        getAiTipBtn.textContent = 'Getting tip...';

        try {
          const systemPrompt = buildSystemPrompt();
          const tip = await callGroqAPI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Give me a personalized wellness tip for today based on my current state.' }
          ], { 
            model: MODELS.fast,
            maxTokens: 200,
            temperature: 0.75
          });
          
          window.AppState.todayData.aiTip = tip;
          setCachedResponse(cacheKey, tip);
          
          const tipContainer = document.getElementById('aiTipContainer');
          if (tipContainer) {
            tipContainer.innerHTML = `<div class="ai-tip-box">${tip}</div>`;
          }
        } catch (error) {
          const errorMsg = handleAPIError(error);
          showToast(errorMsg);
          
          // Use fallback tip
          window.AppState.todayData.aiTip = getFallbackTip();
          const tipContainer = document.getElementById('aiTipContainer');
          if (tipContainer) {
            tipContainer.innerHTML = `<div class="ai-tip-box">${window.AppState.todayData.aiTip}</div>`;
          }
        } finally {
          getAiTipBtn.disabled = false;
          getAiTipBtn.textContent = 'Get AI Tip';
        }
      });
    }

    // Breathing Exercise button
    const breathingBtn = document.getElementById('breathingExerciseBtn');
    if (breathingBtn) {
      breathingBtn.addEventListener('click', () => {
        if (typeof BreathingExercise !== 'undefined') {
          BreathingExercise.show();
        } else {
          showToast('Breathing exercise not available');
        }
      });
    }

    // Save Today button - Bug #8 fix: update streak immediately
    const saveTodayBtn = document.getElementById('saveTodayBtn');
    if (saveTodayBtn) {
      saveTodayBtn.addEventListener('click', () => {
        if (!window.AppState.todayData.mood) {
          showToast('Please select a mood first!');
          return;
        }

        const logs = getLogs();
        const today = new Date().toISOString().split('T')[0];
        const profile = getProfile();
        const bmi = calculateBMI(profile.weight, profile.height);
        
        let xp = 0;
        window.AppState.todayData.habits.forEach(habitId => {
          const habit = HABITS.find(h => h.id === habitId);
          if (habit) xp += habit.xp;
        });

        const existingIndex = logs.findIndex(l => l.date === today);
        let oldXP = 0;
        
        if (existingIndex !== -1) {
          oldXP = logs[existingIndex].xp || 0;
          logs.splice(existingIndex, 1);
        }

        const entry = {
          date: today,
          mood: window.AppState.todayData.mood,
          intensity: window.AppState.todayData.intensity,
          habits: [...window.AppState.todayData.habits],
          water: window.AppState.todayData.water,
          energy: window.AppState.todayData.energy,
          pain: window.AppState.todayData.pain,
          note: window.AppState.todayData.note,
          xp: xp,
          aiTip: window.AppState.todayData.aiTip,
          bmi: bmi ? parseFloat(bmi) : null,
          moodWheel: window.AppState.todayData.moodWheel,
          bodyZones: window.AppState.todayData.bodyZones,
          sleep: window.AppState.todayData.sleep
        };

        logs.unshift(entry);
        setLS('bloom_logs', logs);

        const currentXP = getLS('bloom_xp', 0);
        const newXP = currentXP - oldXP + xp;
        setLS('bloom_xp', newXP);

        const newLevel = getLevelInfo().level;
        const oldLevel = Math.min(Math.floor((currentXP - oldXP) / 100) + 1, 5);
        
        if (newLevel > oldLevel && newLevel <= 5) {
          showLevelUp(newLevel);
        }

        // Bug #8 fix: update streak immediately
        const streak = updateStreak();
        
        // Check achievements after saving
        if (typeof AchievementsModule !== 'undefined') {
          AchievementsModule.checkAchievements();
        }
        
        if (streak > 0 && (streak === 7 || streak === 14 || streak === 30 || streak % 30 === 0)) {
          showConfetti();
          showToast(`🎉 Amazing! ${streak} day streak!`);
        } else {
          showToast('Entry saved successfully!');
        }
      });
    }

    loadTodayData();
  }

  function refresh() {
    updateGreeting();
    updateDateDisplay();
    updateBMIDisplay();
    loadTodayData();
    
    // Re-render sleep tracker
    if (typeof SleepTrackerWidget !== 'undefined') {
      SleepTrackerWidget.render('sleepTrackerCard');
    }
  }

  function showLevelUp(level) {
    const LEVEL_TITLES = ['Seedling', 'Sprout', 'Bloom', 'Flourish', 'Radiant'];
    const modal = document.createElement('div');
    modal.className = 'level-up-modal';
    modal.innerHTML = `<h2>🎉 Level Up!</h2><p style="font-size:1.5rem; margin:0;">You're now Level ${level} - ${LEVEL_TITLES[level-1]}!</p>`;
    document.body.appendChild(modal);
    showConfetti();
    setTimeout(() => modal.remove(), 3000);
  }

  return { init, refresh };
})();
