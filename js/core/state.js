// Global app state

const AppState = {
  todayData: {
    mood: '',
    intensity: 3,
    habits: [],
    water: 0,
    energy: 5,
    pain: 1,
    note: '',
    aiTip: '',
    moodWheel: null,
    bodyZones: [],
    sleep: null
  },
  
  currentTab: 'today',
  
  // Chart instances for cleanup (Bug #3 fix)
  charts: {},
  
  // Snacks state
  currentSnacks: [],
  showingFavorites: false,
  activeFilter: 'all',
  
  // Chat state
  chatHistory: [],
  
  reset() {
    this.todayData = {
      mood: '',
      intensity: 3,
      habits: [],
      water: 0,
      energy: 5,
      pain: 1,
      note: '',
      aiTip: '',
      moodWheel: null,
      bodyZones: [],
      sleep: null
    };
  }
};

// Make it globally accessible
window.AppState = AppState;
window.bloomCharts = AppState.charts;
