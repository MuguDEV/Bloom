// AI Meal Planner

const MealsModule = (() => {
  let initialized = false;
  let currentMealPlan = null;

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('meals');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <h2>AI Meal Planner 🥗</h2>
        <div class="select-group">
          <div class="form-group">
            <label>Number of Days</label>
            <select id="mealDays">
              <option value="1">1 Day</option>
              <option value="3">3 Days</option>
              <option value="5">5 Days</option>
              <option value="7" selected>7 Days</option>
            </select>
          </div>
          <div class="form-group">
            <label>Dietary Preference</label>
            <select id="mealDiet">
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-Vegetarian</option>
              <option value="vegan">Vegan</option>
            </select>
          </div>
          <div class="form-group">
            <label>Daily Calorie Target</label>
            <input type="range" id="mealCalories" min="1200" max="3000" step="100" value="2000" aria-label="Daily calorie target slider">
            <div style="text-align:center; margin-top:0.5rem; font-weight:700; color:var(--sage);">
              <span id="calorieValue">2000</span> cal
            </div>
          </div>
        </div>
        <div class="btn-group">
          <button class="btn" id="generateMealBtn">Generate Plan</button>
          <button class="btn btn-secondary" id="downloadMealBtn" style="display:none;">Download / Print</button>
        </div>
      </div>

      <div id="mealPlanContainer"></div>
    `;

    attachEventListeners();
  }

  function attachEventListeners() {
    // Calorie slider
    const calorieSlider = document.getElementById('mealCalories');
    const calorieValue = document.getElementById('calorieValue');
    if (calorieSlider && calorieValue) {
      calorieSlider.addEventListener('input', () => {
        calorieValue.textContent = calorieSlider.value;
      });
    }

    // Generate meal plan button
    const generateBtn = document.getElementById('generateMealBtn');
    if (generateBtn) {
      generateBtn.addEventListener('click', async () => {
        const apiKey = localStorage.getItem('bloom_groq_key');
        
        if (!apiKey) {
          showAPIKeyBanner();
          showToast('AI Meal Planner requires an API key');
          return;
        }
        
        const days = document.getElementById('mealDays').value;
        const diet = document.getElementById('mealDiet').value;
        const calories = document.getElementById('mealCalories').value;
        
        // Check cache (7 days)
        const cacheKey = `bloom_meal_cache_${diet}_${calories}_${days}`;
        if (isCacheValid(cacheKey, 168)) { // 7 days = 168 hours
          const cachedPlan = getCachedResponse(cacheKey);
          currentMealPlan = JSON.parse(cachedPlan);
          renderMealPlan(currentMealPlan);
          showToast('Meal plan loaded from cache');
          
          // Dispatch event for garden module
          document.dispatchEvent(new CustomEvent('bloom:activity:meal', { 
            detail: { source: 'cache' } 
          }));
          
          document.getElementById('downloadMealBtn').style.display = 'inline-block';
          return;
        }
        
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';

        const profile = getProfile();

        try {
          const systemPrompt = `You are a professional nutritionist. User: ${profile.name}, Age=${profile.age}, Weight=${profile.weight}kg, Height=${profile.height}cm, Diet=${diet}, Allergies=${profile.allergies}, Goals=${profile.goals.join(', ')}. Create a ${days}-day meal plan with ${calories} calories per day.`;
          
          const userPrompt = `Create a ${days}-day meal plan. Return ONLY valid JSON. Format: [{"day":"Day 1","breakfast":"...","lunch":"...","dinner":"...","snacks":"...","calories":N}]. No markdown, no backticks, no explanation.`;
          
          const response = await callGroqAPI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ], {
            model: MODELS.primary,
            maxTokens: 1500,
            temperature: 0.85
          });

          let cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
          const mealPlan = JSON.parse(cleaned);
          currentMealPlan = mealPlan;
          
          // Cache the result
          setCachedResponse(cacheKey, JSON.stringify(mealPlan));
          
          renderMealPlan(mealPlan);
          
          // Dispatch event for garden module
          document.dispatchEvent(new CustomEvent('bloom:activity:meal', { 
            detail: { source: 'generated' } 
          }));
          
          document.getElementById('downloadMealBtn').style.display = 'inline-block';
        } catch (error) {
          console.error('Meal plan generation failed', error);
          showToast(handleAPIError(error));
        } finally {
          generateBtn.disabled = false;
          generateBtn.textContent = 'Generate Plan';
        }
      });
    }

    // Download/Print button
    const downloadBtn = document.getElementById('downloadMealBtn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        window.print();
      });
    }
  }

  function renderMealPlan(mealPlan) {
    const container = document.getElementById('mealPlanContainer');
    if (!container) return;

    let html = '';
    mealPlan.forEach(day => {
      html += `
        <div class="meal-day-card">
          <h3>${day.day}</h3>
          <div class="meal-item">
            <div class="meal-label">Breakfast</div>
            <div class="meal-content">${day.breakfast}</div>
          </div>
          <div class="meal-item">
            <div class="meal-label">Lunch</div>
            <div class="meal-content">${day.lunch}</div>
          </div>
          <div class="meal-item">
            <div class="meal-label">Dinner</div>
            <div class="meal-content">${day.dinner}</div>
          </div>
          ${day.snacks ? `
          <div class="meal-item">
            <div class="meal-label">Snacks</div>
            <div class="meal-content">${day.snacks}</div>
          </div>
          ` : ''}
          <div class="calorie-badge">~${day.calories} calories</div>
        </div>
      `;
    });

    const totalCalories = mealPlan.reduce((sum, day) => sum + (day.calories || 0), 0);
    const avgCalories = Math.round(totalCalories / mealPlan.length);

    html += `
      <div class="calorie-summary">
        <h3>Summary</h3>
        <p>Total: ${totalCalories} calories | Average: ${avgCalories} cal/day</p>
      </div>
    `;

    container.innerHTML = html;
  }

  function refresh() {
    // Refresh when tab becomes active
  }

  return { init, refresh };
})();
