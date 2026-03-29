// AI Snack Advisor

const SnacksModule = (() => {
  let initialized = false;
  let currentSnacks = [];
  let showingFavorites = false;
  let activeFilter = 'all';

  const fallbackSnacks = [
    { name: 'Greek Yogurt Bowl', emoji: '🥣', ingredients: 'Greek yogurt, mixed berries, honey, granola', benefits: 'High protein, probiotics, antioxidants', calories: 180, prepTime: '3 min', category: 'protein', isVeg: true },
    { name: 'Almond Butter Toast', emoji: '🍞', ingredients: 'Whole grain bread, almond butter, banana slices', benefits: 'Healthy fats, fiber, sustained energy', calories: 250, prepTime: '3 min', category: 'energy', isVeg: true },
    { name: 'Hummus & Veggies', emoji: '🥕', ingredients: 'Hummus, carrots, cucumber, bell peppers', benefits: 'Fiber, vitamins, low calorie', calories: 120, prepTime: '5 min', category: 'immunity', isVeg: true },
    { name: 'Dark Chocolate Nuts', emoji: '🍫', ingredients: 'Dark chocolate (70%), almonds, walnuts', benefits: 'Antioxidants, omega-3, mood boost', calories: 200, prepTime: '1 min', category: 'dessert', isVeg: true },
    { name: 'Protein Smoothie', emoji: '🥤', ingredients: 'Protein powder, banana, spinach, almond milk', benefits: 'Muscle recovery, vitamins, energy', calories: 220, prepTime: '5 min', category: 'protein', isVeg: true },
    { name: 'Apple Peanut Butter', emoji: '🍎', ingredients: 'Apple slices, natural peanut butter', benefits: 'Fiber, protein, satisfying', calories: 180, prepTime: '2 min', category: 'energy', isVeg: true },
    { name: 'Trail Mix', emoji: '🥜', ingredients: 'Mixed nuts, dried fruits, dark chocolate chips', benefits: 'Energy boost, healthy fats', calories: 240, prepTime: '1 min', category: 'energy', isVeg: true },
    { name: 'Cottage Cheese Bowl', emoji: '🥛', ingredients: 'Cottage cheese, cherry tomatoes, herbs', benefits: 'High protein, low calorie', calories: 140, prepTime: '3 min', category: 'protein', isVeg: true },
    { name: 'Avocado Toast', emoji: '🥑', ingredients: 'Whole grain toast, avocado, lemon, salt', benefits: 'Healthy fats, fiber, vitamins', calories: 220, prepTime: '4 min', category: 'energy', isVeg: true },
    { name: 'Berry Smoothie', emoji: '🫐', ingredients: 'Mixed berries, Greek yogurt, honey', benefits: 'Antioxidants, probiotics, vitamins', calories: 160, prepTime: '4 min', category: 'immunity', isVeg: true },
    { name: 'Rice Cakes & Avocado', emoji: '🍚', ingredients: 'Rice cakes, avocado, sea salt', benefits: 'Low calorie, healthy fats', calories: 130, prepTime: '2 min', category: 'energy', isVeg: true },
    { name: 'Energy Balls', emoji: '⚡', ingredients: 'Dates, oats, cocoa, coconut', benefits: 'Natural energy, fiber, no added sugar', calories: 150, prepTime: '10 min', category: 'dessert', isVeg: true }
  ];

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('snacks');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <h2>AI Snack Advisor 🍎</h2>
        <div class="select-group">
          <div class="form-group">
            <label>Current Mood</label>
            <select id="snackMood">
              <option value="happy">Happy</option>
              <option value="stressed">Stressed</option>
              <option value="tired">Tired</option>
              <option value="sad">Sad</option>
              <option value="anxious">Anxious</option>
              <option value="energetic">Energetic</option>
            </select>
          </div>

          <div class="form-group">
            <label>Hunger Level</label>
            <input type="range" id="hungerLevel" min="1" max="5" value="3" aria-label="Hunger level slider">
            <div style="text-align:center; margin-top:0.5rem; font-weight:700; color:var(--sage);">
              <span id="hungerValue">3</span> / 5
            </div>
          </div>
          
          <div class="form-group">
            <label>Health Goal</label>
            <select id="snackGoal">
              <option value="weight loss">Weight Loss</option>
              <option value="muscle gain">Muscle Gain</option>
              <option value="immunity">Immunity</option>
              <option value="energy">Energy</option>
              <option value="mental clarity">Mental Clarity</option>
            </select>
          </div>
        </div>
        <div class="btn-group">
          <button class="btn" id="askSnackBtn">Ask AI</button>
          <button class="btn btn-secondary" id="viewFavoritesBtn">View Favorites</button>
        </div>
      </div>

      <div class="card">
        <div class="filter-buttons">
          <button class="filter-btn active" data-filter="all">All</button>
          <button class="filter-btn" data-filter="veg">Veg</button>
          <button class="filter-btn" data-filter="vegan">Vegan</button>
          <button class="filter-btn" data-filter="protein">High Protein</button>
          <button class="filter-btn" data-filter="lowcal">Low Cal</button>
        </div>
        <div class="snack-grid" id="snackGrid"></div>
      </div>
    `;

    attachEventListeners();
    currentSnacks = fallbackSnacks.slice(0, 4);
    renderSnacks(currentSnacks);
  }

  function attachEventListeners() {
    // Hunger slider
    const hungerSlider = document.getElementById('hungerLevel');
    const hungerValue = document.getElementById('hungerValue');
    if (hungerSlider && hungerValue) {
      hungerSlider.addEventListener('input', () => {
        hungerValue.textContent = hungerSlider.value;
      });
    }

    // Ask AI button
    const askSnackBtn = document.getElementById('askSnackBtn');
    if (askSnackBtn) {
      askSnackBtn.addEventListener('click', async () => {
        const apiKey = localStorage.getItem('bloom_groq_key');
        
        if (!apiKey) {
          showAPIKeyBanner();
          currentSnacks = fallbackSnacks.slice(0, 4);
          renderSnacks(currentSnacks);
          return;
        }
        
        askSnackBtn.disabled = true;
        askSnackBtn.textContent = 'Asking AI...';

        const mood = document.getElementById('snackMood').value;
        const hunger = document.getElementById('hungerLevel').value;
        const goal = document.getElementById('snackGoal').value;
        const profile = getProfile();

        try {
          const systemPrompt = `You are a nutrition expert. User: ${profile.name}, Age=${profile.age}, Goals=${goal}, Allergies=${profile.allergies}, Diet=${profile.diet}. Current mood: ${mood}, Hunger level: ${hunger}/5.`;
          const userPrompt = `Suggest 4 personalized snacks. Return ONLY a valid JSON array. No explanation. No markdown. No backticks. Format: [{"name":"...","emoji":"...","ingredients":"...","benefits":"...","calories":N,"prepTime":"...","category":"energy|immunity|protein|dessert","isVeg":true}]`;
          
          const response = await callGroqAPI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ], {
            model: MODELS.fast,
            maxTokens: 600,
            temperature: 0.75
          });

          let cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
          const snacks = JSON.parse(cleaned);
          currentSnacks = snacks;
          renderSnacks(snacks);
        } catch (error) {
          console.error('AI failed, using fallback', error);
          showToast(handleAPIError(error));
          currentSnacks = fallbackSnacks.slice(0, 4);
          renderSnacks(currentSnacks);
        } finally {
          askSnackBtn.disabled = false;
          askSnackBtn.textContent = 'Ask AI';
        }
      });
    }

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        if (!showingFavorites) {
          renderSnacks(currentSnacks);
        }
      });
    });

    // View favorites button
    const viewFavoritesBtn = document.getElementById('viewFavoritesBtn');
    if (viewFavoritesBtn) {
      viewFavoritesBtn.addEventListener('click', () => {
        showingFavorites = !showingFavorites;
        
        if (showingFavorites) {
          viewFavoritesBtn.textContent = 'View All';
          const favorites = getLS('bloom_fav_snacks', []);
          renderSnacks(favorites);
        } else {
          viewFavoritesBtn.textContent = 'View Favorites';
          renderSnacks(currentSnacks);
        }
      });
    }
  }

  function renderSnacks(snacks) {
    const grid = document.getElementById('snackGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    let filtered = snacks;
    if (activeFilter !== 'all') {
      filtered = snacks.filter(s => {
        if (activeFilter === 'veg') return s.isVeg;
        if (activeFilter === 'vegan') return s.isVeg && !s.ingredients.toLowerCase().includes('yogurt') && !s.ingredients.toLowerCase().includes('cheese') && !s.ingredients.toLowerCase().includes('honey');
        if (activeFilter === 'protein') return s.category === 'protein' || s.calories > 200;
        if (activeFilter === 'lowcal') return s.calories < 150;
        return true;
      });
    }

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🍽️</div><div class="empty-state-text">No snacks match your filter</div></div>';
      return;
    }

    const favorites = getLS('bloom_fav_snacks', []);
    
    filtered.forEach(snack => {
      const isFav = favorites.some(f => f.name === snack.name);
      const card = document.createElement('div');
      card.className = `snack-card ${snack.category}`;
      card.innerHTML = `
        <button class="fav-btn" data-snack='${JSON.stringify(snack).replace(/'/g, '&apos;')}' aria-label="${isFav ? 'Remove from' : 'Add to'} favorites">${isFav ? '❤️' : '🤍'}</button>
        <div class="snack-emoji">${snack.emoji}</div>
        <div class="snack-name">${snack.name}</div>
        <div class="snack-details">
          <p><strong>Ingredients:</strong> ${snack.ingredients}</p>
          <p><strong>Benefits:</strong> ${snack.benefits}</p>
          <p><strong>Calories:</strong> ${snack.calories} | <strong>Prep:</strong> ${snack.prepTime}</p>
        </div>
      `;
      
      const favBtn = card.querySelector('.fav-btn');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const snackData = JSON.parse(favBtn.dataset.snack.replace(/&apos;/g, "'"));
        let favorites = getLS('bloom_fav_snacks', []);
        const index = favorites.findIndex(f => f.name === snackData.name);
        
        if (index !== -1) {
          favorites.splice(index, 1);
          favBtn.textContent = '🤍';
          favBtn.setAttribute('aria-label', 'Add to favorites');
          showToast('Removed from favorites');
        } else {
          favorites.push(snackData);
          favBtn.textContent = '❤️';
          favBtn.setAttribute('aria-label', 'Remove from favorites');
          showToast('Added to favorites');
        }
        
        setLS('bloom_fav_snacks', favorites);
      });
      
      grid.appendChild(card);
    });
  }

  function refresh() {
    // Refresh when tab becomes active
  }

  return { init, refresh };
})();
