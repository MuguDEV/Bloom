// Growth calculations and time-based progression - Enhanced version

const GrowthEngine = (() => {
  const STAGE_DURATIONS = {
    seed: 24 * 60 * 60 * 1000,      // 24 hours
    sprout: 48 * 60 * 60 * 1000,    // 48 hours
    growing: 72 * 60 * 60 * 1000,   // 72 hours
    blooming: 96 * 60 * 60 * 1000   // 96 hours
  };

  const TOTAL_GROWTH_TIME = Object.values(STAGE_DURATIONS).reduce((a, b) => a + b, 0);
  const STAGES = ['seed', 'sprout', 'growing', 'blooming', 'mature'];
  const MIN_GROWTH_PERCENTAGE = 0.25; // Minimum 25% of original time

  function calculateCurrentStage(plant, accelerationBonus = 0) {
    const now = Date.now();
    const planted = plant.timestamps.planted;
    
    // Apply acceleration bonus
    const effectiveElapsed = now - planted - accelerationBonus;
    
    // Ensure we don't go negative
    if (effectiveElapsed < 0) return 'seed';

    // Calculate cumulative durations
    const cumulativeDurations = [
      STAGE_DURATIONS.seed,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout + STAGE_DURATIONS.growing,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout + STAGE_DURATIONS.growing + STAGE_DURATIONS.blooming
    ];

    if (effectiveElapsed < cumulativeDurations[0]) {
      return 'seed';
    } else if (effectiveElapsed < cumulativeDurations[1]) {
      return 'sprout';
    } else if (effectiveElapsed < cumulativeDurations[2]) {
      return 'growing';
    } else if (effectiveElapsed < cumulativeDurations[3]) {
      return 'blooming';
    } else {
      return 'mature';
    }
  }

  function getTimeToNextStage(plant, accelerationBonus = 0) {
    if (plant.stage === 'mature') return null;

    const now = Date.now();
    const planted = plant.timestamps.planted;
    const effectiveElapsed = now - planted - accelerationBonus;

    const stageIndex = STAGES.indexOf(plant.stage);
    if (stageIndex === -1 || stageIndex >= STAGES.length - 1) return null;

    // Calculate cumulative duration to next stage
    const cumulativeDurations = [
      STAGE_DURATIONS.seed,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout + STAGE_DURATIONS.growing,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout + STAGE_DURATIONS.growing + STAGE_DURATIONS.blooming
    ];

    const nextStageDuration = cumulativeDurations[stageIndex];
    const remaining = nextStageDuration - effectiveElapsed;

    return Math.max(0, remaining);
  }

  function applyAcceleration(activityType, currentBonus) {
    let bonus = 0;

    switch (activityType) {
      case 'habits_5plus':
        bonus = 4 * 60 * 60 * 1000; // 4 hours
        break;
      case 'complete_day':
        bonus = 8 * 60 * 60 * 1000; // 8 hours
        break;
      case 'streak_3day':
        bonus = 12 * 60 * 60 * 1000; // 12 hours
        break;
      default:
        return currentBonus;
    }

    const newBonus = currentBonus + bonus;
    const maxAcceleration = TOTAL_GROWTH_TIME * (1 - MIN_GROWTH_PERCENTAGE);
    
    return Math.min(newBonus, maxAcceleration);
  }

  function checkAllPlantsForGrowth(plants, accelerationBonus) {
    const grownPlants = [];

    plants.forEach(plant => {
      const oldStage = plant.stage;
      const newStage = calculateCurrentStage(plant, accelerationBonus);

      const oldIndex = STAGES.indexOf(oldStage);
      const newIndex = STAGES.indexOf(newStage);

      // Only count as growth if stage actually advanced
      if (newIndex > oldIndex) {
        grownPlants.push({ plant, oldStage, newStage });
      }
    });

    return grownPlants;
  }

  function formatTimeRemaining(ms) {
    if (!ms || ms <= 0) return 'Ready!';

    const totalMinutes = Math.floor(ms / (60 * 1000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours > 48) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
    } else if (hours > 0) {
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  }

  function getGrowthProgress(plant, accelerationBonus = 0) {
    if (plant.stage === 'mature') return 100;

    const now = Date.now();
    const planted = plant.timestamps.planted;
    const effectiveElapsed = now - planted - accelerationBonus;

    const stageIndex = STAGES.indexOf(plant.stage);
    if (stageIndex === -1) return 0;

    // Calculate progress within current stage
    const cumulativeDurations = [
      0,
      STAGE_DURATIONS.seed,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout + STAGE_DURATIONS.growing,
      STAGE_DURATIONS.seed + STAGE_DURATIONS.sprout + STAGE_DURATIONS.growing + STAGE_DURATIONS.blooming
    ];

    const stageStart = cumulativeDurations[stageIndex];
    const stageEnd = cumulativeDurations[stageIndex + 1];
    const stageDuration = stageEnd - stageStart;
    const stageProgress = effectiveElapsed - stageStart;

    const percentage = (stageProgress / stageDuration) * 100;
    return Math.min(100, Math.max(0, percentage));
  }

  return {
    calculateCurrentStage,
    getTimeToNextStage,
    applyAcceleration,
    checkAllPlantsForGrowth,
    formatTimeRemaining,
    getGrowthProgress,
    STAGE_DURATIONS,
    STAGES
  };
})();
