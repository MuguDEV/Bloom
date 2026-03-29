// Plant definitions and unlock logic

const PlantCatalog = (() => {
  const PLANTS = [
    // Flowers (Level 1-5)
    { id: 'daisy', name: 'Daisy', category: 'flower', cost: 20, unlockLevel: 1, 
      description: 'A cheerful white flower', emoji: '🌼' },
    { id: 'tulip', name: 'Tulip', category: 'flower', cost: 25, unlockLevel: 1,
      description: 'Elegant spring bloom', emoji: '🌷' },
    { id: 'sunflower', name: 'Sunflower', category: 'flower', cost: 30, unlockLevel: 1,
      description: 'Bright and sunny', emoji: '🌻' },
    { id: 'rose', name: 'Rose', category: 'flower', cost: 40, unlockLevel: 2,
      description: 'Classic symbol of beauty', emoji: '🌹' },
    { id: 'lily', name: 'Lily', category: 'flower', cost: 45, unlockLevel: 2,
      description: 'Pure and graceful', emoji: '🌺' },
    { id: 'orchid', name: 'Orchid', category: 'flower', cost: 60, unlockLevel: 4,
      description: 'Exotic and rare', emoji: '🌸' },
    { id: 'lotus', name: 'Lotus', category: 'flower', cost: 65, unlockLevel: 4,
      description: 'Symbol of enlightenment', emoji: '🪷' },
    { id: 'cherry_blossom', name: 'Cherry Blossom', category: 'flower', cost: 80, unlockLevel: 5,
      description: 'Delicate pink petals', emoji: '🌸' },
    { id: 'iris', name: 'Iris', category: 'flower', cost: 85, unlockLevel: 5,
      description: 'Regal purple bloom', emoji: '🌺' },
    
    // Trees (Level 2-5)
    { id: 'oak', name: 'Oak Tree', category: 'tree', cost: 50, unlockLevel: 2,
      description: 'Strong and enduring', emoji: '🌳' },
    { id: 'pine', name: 'Pine Tree', category: 'tree', cost: 55, unlockLevel: 3,
      description: 'Evergreen beauty', emoji: '🌲' },
    { id: 'maple', name: 'Maple Tree', category: 'tree', cost: 70, unlockLevel: 5,
      description: 'Vibrant autumn colors', emoji: '🍁' },
    { id: 'willow', name: 'Willow Tree', category: 'tree', cost: 75, unlockLevel: 5,
      description: 'Graceful and flowing', emoji: '🌳' },
    
    // Shrubs (Level 3+)
    { id: 'lavender', name: 'Lavender Bush', category: 'shrub', cost: 35, unlockLevel: 3,
      description: 'Calming purple blooms', emoji: '🪻' },
    { id: 'rosemary', name: 'Rosemary', category: 'shrub', cost: 40, unlockLevel: 3,
      description: 'Aromatic herb', emoji: '🌿' }
  ];

  const SPRITE_DATA = {
    seed: { color: '#8b7355', size: 4 },
    sprout: { color: '#4a8a5f', size: 8 },
    growing: { color: '#6ba876', size: 16 },
    blooming: { color: '#e8c09a', size: 24 },
    mature: { color: '#d4a574', size: 32 }
  };

  function getUnlockedPlants(userLevel) {
    return PLANTS.filter(p => p.unlockLevel <= userLevel);
  }

  function getPlantById(plantId) {
    return PLANTS.find(p => p.id === plantId);
  }

  function getPlantsByCategory(category) {
    return PLANTS.filter(p => p.category === category);
  }

  function getSpriteData(stage) {
    return SPRITE_DATA[stage] || SPRITE_DATA.seed;
  }

  function getAllPlants() {
    return PLANTS;
  }

  return {
    getUnlockedPlants,
    getPlantById,
    getPlantsByCategory,
    getSpriteData,
    getAllPlants
  };
})();
