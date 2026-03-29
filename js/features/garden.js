// Main Garden Module - orchestration and UI - Enhanced version

const GardenModule = (() => {
  let initialized = false;
  let plantingMode = false;
  let selectedPlantType = null;
  let canvas = null;
  let refreshInterval = null;

  function init() {
    if (initialized) return;

    // Load state first
    const loaded = GardenState.load();
    
    // Auto-unlock plants based on user level
    const userLevel = window.AppState?.level || 1;
    const unlockedPlants = PlantCatalog.getUnlockedPlants(userLevel);
    unlockedPlants.forEach(plant => {
      GardenState.unlockPlant(plant.id);
    });
    
    const container = document.getElementById('garden');
    if (!container) return;

    container.innerHTML = `
      <div class="garden-container">
        <div class="garden-header">
          <h2>🌱 My Garden</h2>
          <div class="garden-points">💎 <span id="garden-points">0</span> Points</div>
        </div>
        
        <canvas id="garden-canvas"></canvas>
        
        <div class="garden-controls">
          <button class="btn btn-primary" id="garden-catalog-btn">📖 Catalog</button>
          <button class="btn btn-secondary" id="garden-milestones-btn">🎯 Milestones</button>
          <button class="btn btn-secondary" id="garden-help-btn">❓ Help</button>
        </div>
        
        <div class="garden-status" id="garden-status"></div>
      </div>
    `;

    canvas = document.getElementById('garden-canvas');
    const canvasReady = CanvasRenderer.init(canvas);
    
    if (!canvasReady) {
      console.error('Failed to initialize canvas');
      return;
    }

    setupEventListeners();
    subscribeToActivityEvents();
    checkForGrowth();
    updateUI();
    
    // Initial render after a short delay to ensure canvas is ready
    setTimeout(() => {
      const state = GardenState.getState();
      CanvasRenderer.render(state);
    }, 100);

    // Auto-refresh every 5 minutes to check for growth
    refreshInterval = setInterval(() => {
      if (window.AppState?.currentTab === 'garden') {
        checkForGrowth();
        updateUI();
      }
    }, 5 * 60 * 1000);

    if (!GardenState.getState().tutorialComplete) {
      setTimeout(showTutorial, 500);
    }

    initialized = true;
  }

  function setupEventListeners() {
    document.getElementById('garden-catalog-btn')?.addEventListener('click', showCatalog);
    document.getElementById('garden-milestones-btn')?.addEventListener('click', showMilestones);
    document.getElementById('garden-help-btn')?.addEventListener('click', showTutorial);

    canvas?.addEventListener('click', handleCanvasClick);
  }

  function subscribeToActivityEvents() {
    document.addEventListener('bloom:activity:habit', () => awardPoints(5, 'habit'));
    document.addEventListener('bloom:activity:meal', () => awardPoints(10, 'meal'));
    document.addEventListener('bloom:activity:water', (e) => {
      if (e.detail?.glasses >= 8) awardPoints(15, 'water');
    });
    document.addEventListener('bloom:activity:breathing', () => awardPoints(8, 'breathing'));
    document.addEventListener('bloom:activity:sleep', () => awardPoints(12, 'sleep'));
    document.addEventListener('bloom:achievement', () => awardPoints(25, 'achievement'));
    document.addEventListener('bloom:streak:7day', () => awardPoints(50, '7-day streak'));
  }

  function awardPoints(amount, source) {
    GardenState.addPoints(amount);
    updateUI();
    showToast(`🌱 +${amount} points for ${source}!`);
  }

  function checkForGrowth() {
    const state = GardenState.getState();
    const grownPlants = GrowthEngine.checkAllPlantsForGrowth(state.plants, state.accelerationBonus);

    grownPlants.forEach(({ plant, newStage }) => {
      GardenState.updatePlantStage(plant.id, newStage);
      CanvasRenderer.animateGrowth(plant.position);
    });

    if (grownPlants.length > 0) {
      showToast(`🌸 ${grownPlants.length} plant${grownPlants.length > 1 ? 's' : ''} grew!`);
      checkMilestones();
    }

    GardenState.updateLastChecked();
  }

  function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Validate click position
    const canvasHeight = rect.height;
    const plantingZoneStart = canvasHeight * 0.6;
    const plantingZoneEnd = canvasHeight * 0.88;

    if (plantingMode && selectedPlantType) {
      // Check if click is in valid planting zone
      if (y >= plantingZoneStart && y <= plantingZoneEnd) {
        // Check if too close to other plants
        const state = GardenState.getState();
        const tooClose = state.plants.some(p => {
          const dx = p.position.x - x;
          const dy = p.position.y - y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          return distance < 40; // Minimum spacing
        });
        
        if (tooClose) {
          showToast('❌ Too close to another plant!');
          return;
        }
        
        plantFlora(selectedPlantType, { x, y });
      } else {
        showToast('❌ Plant in the grass area!');
      }
    } else {
      const state = GardenState.getState();
      const plant = CanvasRenderer.getPlantAtPosition(x, y, state.plants);
      if (plant) {
        showPlantDetails(plant);
      }
    }
  }

  function showCatalog() {
    const userLevel = window.AppState?.level || 1;
    const unlockedPlants = PlantCatalog.getUnlockedPlants(userLevel);
    const allPlants = PlantCatalog.getAllPlants();
    const state = GardenState.getState();

    let html = '<div class="modal-overlay" id="catalog-modal"><div class="modal-content"><h3>Plant Catalog</h3><div class="plant-grid">';

    allPlants.forEach(plant => {
      const unlocked = plant.unlockLevel <= userLevel;
      const canAfford = state.points >= plant.cost;
      
      html += `
        <div class="plant-card ${unlocked ? '' : 'locked'}" data-plant="${plant.id}">
          <div class="plant-emoji">${unlocked ? plant.emoji : '🔒'}</div>
          <div class="plant-name">${plant.name}</div>
          <div class="plant-cost">${plant.cost} points</div>
          ${unlocked ? 
            `<button class="btn btn-sm ${canAfford ? 'btn-primary' : 'btn-disabled'}" 
              onclick="GardenModule.enterPlantingMode('${plant.id}')" 
              ${!canAfford ? 'disabled' : ''}>Plant</button>` :
            `<div class="plant-locked">Level ${plant.unlockLevel}</div>`
          }
        </div>
      `;
    });

    html += '</div><button class="btn btn-secondary" onclick="GardenModule.closeCatalog()">Close</button></div></div>';

    document.body.insertAdjacentHTML('beforeend', html);
  }

  function closeCatalog() {
    document.getElementById('catalog-modal')?.remove();
  }

  function enterPlantingMode(plantType) {
    const plantDef = PlantCatalog.getPlantById(plantType);
    const state = GardenState.getState();

    if (state.points < plantDef.cost) {
      showToast(`❌ Need ${plantDef.cost} points (you have ${state.points})`);
      return;
    }

    if (state.plants.length >= 50) {
      showToast('❌ Garden is full (max 50 plants)');
      return;
    }

    plantingMode = true;
    selectedPlantType = plantType;
    closeCatalog();
    
    showToast(`🌱 Tap to plant ${plantDef.name}`);
    updateUI();
  }

  function plantFlora(plantType, position) {
    const plantDef = PlantCatalog.getPlantById(plantType);
    if (!plantDef) {
      showToast('❌ Invalid plant type');
      exitPlantingMode();
      return;
    }
    
    const state = GardenState.getState();

    if (!GardenState.deductPoints(plantDef.cost)) {
      showToast('❌ Not enough points');
      exitPlantingMode();
      return;
    }

    const plant = GardenState.addPlant(plantType, position);
    CanvasRenderer.animatePlanting(position);
    
    // Play success sound if available
    if (typeof MicroInteractions !== 'undefined') {
      MicroInteractions.playSound('success');
    }
    
    showToast(`🌱 ${plantDef.name} planted! It will sprout in 24h`);
    
    exitPlantingMode();
    updateUI();
    checkMilestones();
  }

  function exitPlantingMode() {
    plantingMode = false;
    selectedPlantType = null;
  }

  function showPlantDetails(plant) {
    const plantDef = PlantCatalog.getPlantById(plant.type);
    const state = GardenState.getState();
    const timeToNext = GrowthEngine.getTimeToNextStage(plant, state.accelerationBonus);

    const html = `
      <div class="modal-overlay" id="plant-details-modal">
        <div class="modal-content">
          <h3>${plantDef.emoji} ${plantDef.name}</h3>
          <p>Stage: ${plant.stage} (${GrowthEngine.STAGES.indexOf(plant.stage) + 1}/5)</p>
          ${timeToNext ? `<p>Next: ${GrowthEngine.formatTimeRemaining(timeToNext)}</p>` : '<p>Fully grown! 🌟</p>'}
          <p>Planted: ${new Date(plant.timestamps.planted).toLocaleDateString()}</p>
          <button class="btn btn-danger" onclick="GardenModule.confirmRemovePlant('${plant.id}')">🗑️ Remove</button>
          <button class="btn btn-secondary" onclick="GardenModule.closePlantDetails()">Close</button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
  }

  function closePlantDetails() {
    document.getElementById('plant-details-modal')?.remove();
  }

  function confirmRemovePlant(plantId) {
    if (confirm('Remove this plant? You\'ll get 50% refund.')) {
      const plant = GardenState.getState().plants.find(p => p.id === plantId);
      if (plant && plant.stage !== 'seed') {
        const plantDef = PlantCatalog.getPlantById(plant.type);
        const refund = Math.floor(plantDef.cost * 0.5);
        GardenState.addPoints(refund);
        showToast(`💎 Refunded ${refund} points`);
      }
      
      GardenState.removePlant(plantId);
      closePlantDetails();
      updateUI();
    }
  }

  function showMilestones() {
    const state = GardenState.getState();
    const maturePlants = state.plants.filter(p => p.stage === 'mature').length;
    const uniqueTypes = new Set(state.plants.map(p => p.type)).size;

    const html = `
      <div class="modal-overlay" id="milestones-modal">
        <div class="modal-content">
          <h3>🎯 Garden Milestones</h3>
          <div class="milestone-list">
            <div class="milestone ${state.plants.length > 0 ? 'complete' : ''}">
              <span>🌱 First Seed</span>
              <span>${state.plants.length > 0 ? '✅' : '⏳'}</span>
            </div>
            <div class="milestone ${maturePlants >= 10 ? 'complete' : ''}">
              <span>🌸 Blooming Garden (10 mature)</span>
              <span>${maturePlants >= 10 ? '✅' : `${maturePlants}/10`}</span>
            </div>
            <div class="milestone ${maturePlants >= 25 ? 'complete' : ''}">
              <span>🌺 Flourishing Paradise (25 mature)</span>
              <span>${maturePlants >= 25 ? '✅' : `${maturePlants}/25`}</span>
            </div>
            <div class="milestone ${uniqueTypes >= 15 ? 'complete' : ''}">
              <span>🏆 Master Gardener (all types)</span>
              <span>${uniqueTypes >= 15 ? '✅' : `${uniqueTypes}/15`}</span>
            </div>
          </div>
          <button class="btn btn-secondary" onclick="GardenModule.closeMilestones()">Close</button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
  }

  function closeMilestones() {
    document.getElementById('milestones-modal')?.remove();
  }

  function checkMilestones() {
    const state = GardenState.getState();
    const maturePlants = state.plants.filter(p => p.stage === 'mature').length;

    if (state.plants.length === 1 && !state.milestones.first_seed) {
      GardenState.completeMilestone('first_seed', 50);
      showToast('🎉 Milestone: First Seed! +50 points');
    }

    if (maturePlants >= 10 && !state.milestones.blooming_garden) {
      GardenState.completeMilestone('blooming_garden', 100);
      showToast('🎉 Milestone: Blooming Garden! +100 points');
    }

    if (maturePlants >= 25 && !state.milestones.flourishing_paradise) {
      GardenState.completeMilestone('flourishing_paradise', 200);
      showToast('🎉 Milestone: Flourishing Paradise! +200 points');
    }
  }

  function showTutorial() {
    const html = `
      <div class="modal-overlay" id="tutorial-modal">
        <div class="modal-content">
          <h3>🌱 Welcome to Your Garden!</h3>
          <p>Complete wellness activities to earn plant points.</p>
          <p>Use points to plant flowers, trees, and shrubs.</p>
          <p>Watch your plants grow over time!</p>
          <p>Here's 50 points to get started! 🎁</p>
          <button class="btn btn-primary" onclick="GardenModule.completeTutorial()">Let's Grow!</button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
  }

  function completeTutorial() {
    GardenState.setTutorialComplete();
    GardenState.addPoints(50);
    document.getElementById('tutorial-modal')?.remove();
    updateUI();
    showToast('🌱 Tutorial complete! +50 points');
  }

  function updateUI() {
    const state = GardenState.getState();
    
    const pointsEl = document.getElementById('garden-points');
    if (pointsEl) {
      // Animate point change
      const currentPoints = parseInt(pointsEl.textContent) || 0;
      if (currentPoints !== state.points) {
        animateNumber(pointsEl, currentPoints, state.points, 500);
      }
    }

    const statusEl = document.getElementById('garden-status');
    if (statusEl) {
      const nextGrowth = state.plants
        .map(p => ({ plant: p, time: GrowthEngine.getTimeToNextStage(p, state.accelerationBonus) }))
        .filter(({ time }) => time !== null)
        .sort((a, b) => a.time - b.time)[0];

      if (nextGrowth) {
        const plantDef = PlantCatalog.getPlantById(nextGrowth.plant.type);
        statusEl.innerHTML = `
          <span>📊 ${state.plants.length} plants</span>
          <span>•</span>
          <span>Next: ${plantDef.name} in ${GrowthEngine.formatTimeRemaining(nextGrowth.time)}</span>
        `;
      } else {
        if (state.plants.length > 0) {
          const maturePlants = state.plants.filter(p => p.stage === 'mature').length;
          statusEl.innerHTML = `
            <span>📊 ${state.plants.length} plants</span>
            <span>•</span>
            <span>🌟 ${maturePlants} mature</span>
          `;
        } else {
          statusEl.textContent = 'Plant your first seed!';
        }
      }
    }

    CanvasRenderer.render(state);
  }
  
  function animateNumber(element, start, end, duration) {
    const startTime = Date.now();
    const difference = end - start;
    
    function update() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(start + difference * progress);
      element.textContent = current;
      
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }
    
    update();
  }

  function refresh() {
    if (!initialized) return;
    checkForGrowth();
    updateUI();
  }
  
  function cleanup() {
    if (refreshInterval) {
      clearInterval(refreshInterval);
      refreshInterval = null;
    }
    CanvasRenderer.cleanup();
    initialized = false;
  }

  return {
    init,
    refresh,
    cleanup,
    awardPoints,
    enterPlantingMode,
    closeCatalog,
    closePlantDetails,
    confirmRemovePlant,
    closeMilestones,
    completeTutorial
  };
})();
