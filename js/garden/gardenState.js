// Garden state management and persistence - Enhanced version

const GardenState = (() => {
  const STORAGE_KEY = 'bloom_garden_state';
  const VERSION = 1;
  const MAX_PLANTS = 50;

  let state = {
    plants: [],
    points: 0,
    unlockedPlants: [],
    milestones: {},
    tutorialComplete: false,
    accelerationBonus: 0,
    lastChecked: Date.now(),
    version: VERSION
  };

  function load() {
    try {
      const saved = getLS(STORAGE_KEY);
      if (saved) {
        // Validate loaded state
        if (validate(saved)) {
          state = { ...state, ...saved };
          if (state.version !== VERSION) {
            migrate(state.version, VERSION);
          }
          return true;
        } else {
          console.warn('Invalid garden state, using defaults');
        }
      }
    } catch (e) {
      console.error('Failed to load garden state:', e);
    }
    return false;
  }

  function save() {
    try {
      // Validate before saving
      if (!validate(state)) {
        console.error('Invalid state, not saving');
        return false;
      }
      
      setLS(STORAGE_KEY, state);
      return true;
    } catch (e) {
      console.error('Failed to save garden state:', e);
      return false;
    }
  }

  function migrate(fromVersion, toVersion) {
    // Future migrations go here
    state.version = toVersion;
    save();
  }

  function addPlant(plantType, position) {
    if (state.plants.length >= MAX_PLANTS) {
      console.error('Garden is full');
      return null;
    }
    
    // Validate position
    if (!position || typeof position.x !== 'number' || typeof position.y !== 'number') {
      console.error('Invalid plant position');
      return null;
    }
    
    const plant = {
      id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: plantType,
      position: { x: Math.round(position.x), y: Math.round(position.y) },
      stage: 'seed',
      timestamps: {
        planted: Date.now(),
        seed: Date.now(),
        sprout: null,
        growing: null,
        blooming: null,
        mature: null
      },
      accelerationApplied: 0
    };
    
    state.plants.push(plant);
    save();
    return plant;
  }

  function removePlant(plantId) {
    const index = state.plants.findIndex(p => p.id === plantId);
    if (index !== -1) {
      const plant = state.plants[index];
      state.plants.splice(index, 1);
      save();
      return plant;
    }
    return null;
  }

  function updatePlantStage(plantId, newStage) {
    const plant = state.plants.find(p => p.id === plantId);
    if (plant) {
      plant.stage = newStage;
      plant.timestamps[newStage] = Date.now();
      save();
      return true;
    }
    return false;
  }

  function addPoints(amount) {
    if (typeof amount !== 'number' || amount < 0) {
      console.error('Invalid points amount');
      return false;
    }
    state.points += Math.floor(amount);
    save();
    return true;
  }

  function deductPoints(amount) {
    if (typeof amount !== 'number' || amount < 0) {
      console.error('Invalid points amount');
      return false;
    }
    
    if (state.points >= amount) {
      state.points -= Math.floor(amount);
      save();
      return true;
    }
    return false;
  }

  function unlockPlant(plantId) {
    if (!plantId || typeof plantId !== 'string') {
      console.error('Invalid plant ID');
      return false;
    }
    
    if (!state.unlockedPlants.includes(plantId)) {
      state.unlockedPlants.push(plantId);
      save();
      return true;
    }
    return false;
  }

  function completeMilestone(milestoneId, reward) {
    if (!state.milestones[milestoneId]) {
      state.milestones[milestoneId] = {
        complete: true,
        timestamp: Date.now()
      };
      if (reward && typeof reward === 'number') {
        addPoints(reward);
      }
      save();
      return true;
    }
    return false;
  }

  function exportState() {
    return JSON.stringify(state, null, 2);
  }

  function importState(jsonString) {
    try {
      const imported = JSON.parse(jsonString);
      if (validate(imported)) {
        state = imported;
        save();
        return true;
      } else {
        console.error('Invalid imported state');
      }
    } catch (e) {
      console.error('Failed to import state:', e);
    }
    return false;
  }

  function validate(stateObj) {
    if (!stateObj || typeof stateObj !== 'object') return false;
    
    // Check required properties
    if (!Array.isArray(stateObj.plants)) return false;
    if (typeof stateObj.points !== 'number') return false;
    if (!Array.isArray(stateObj.unlockedPlants)) return false;
    if (typeof stateObj.milestones !== 'object') return false;
    
    // Validate points are non-negative
    if (stateObj.points < 0) return false;
    
    // Validate plant count
    if (stateObj.plants.length > MAX_PLANTS) return false;
    
    // Validate each plant
    for (const plant of stateObj.plants) {
      if (!plant.id || !plant.type || !plant.stage) return false;
      if (!plant.position || typeof plant.position.x !== 'number' || typeof plant.position.y !== 'number') return false;
      if (!plant.timestamps || !plant.timestamps.planted) return false;
    }
    
    return true;
  }

  function getState() {
    return state;
  }

  function setTutorialComplete() {
    state.tutorialComplete = true;
    save();
  }

  function updateAcceleration(bonus) {
    if (typeof bonus !== 'number' || bonus < 0) {
      console.error('Invalid acceleration bonus');
      return false;
    }
    state.accelerationBonus = bonus;
    save();
    return true;
  }

  function updateLastChecked() {
    state.lastChecked = Date.now();
    save();
  }

  function reset() {
    state = {
      plants: [],
      points: 0,
      unlockedPlants: [],
      milestones: {},
      tutorialComplete: false,
      accelerationBonus: 0,
      lastChecked: Date.now(),
      version: VERSION
    };
    save();
  }

  return {
    load,
    save,
    addPlant,
    removePlant,
    updatePlantStage,
    addPoints,
    deductPoints,
    unlockPlant,
    completeMilestone,
    exportState,
    importState,
    getState,
    setTutorialComplete,
    updateAcceleration,
    updateLastChecked,
    reset,
    MAX_PLANTS
  };
})();
