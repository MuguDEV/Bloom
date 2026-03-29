// Main app initialization and tab routing

const App = (() => {
  const modules = {
    today: TodayModule,
    dashboard: DashboardModule,
    snacks: SnacksModule,
    meals: MealsModule,
    coach: CoachModule,
    garden: GardenModule,
    history: HistoryModule,
    achievements: AchievementsModule,
    profile: ProfileModule
  };

  let currentTab = 'today';

  function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        switchTab(tabName);
      });
    });
  }

  function switchTab(tabName) {
    if (currentTab === tabName) return;

    // Get current and new tab content
    const currentContent = document.getElementById(currentTab);
    const newContent = document.getElementById(tabName);
    
    if (!newContent) {
      console.warn(`Tab content not found for: ${tabName}`);
      return;
    }

    // Update button states immediately
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Hide current content immediately
    if (currentContent) {
      currentContent.classList.remove('active');
    }

    // Show new content immediately
    newContent.classList.add('active');
    
    // Initialize module if not already initialized
    if (modules[tabName]) {
      try {
        modules[tabName].init();
        
        // Refresh module when switching to it
        if (modules[tabName].refresh) {
          modules[tabName].refresh();
        }
      } catch (error) {
        console.error(`Error initializing ${tabName} module:`, error);
      }
    }

    currentTab = tabName;
    if (window.AppState) {
      window.AppState.currentTab = tabName;
    }
    
    // Update SEO meta tags
    if (typeof SEOManager !== 'undefined') {
      SEOManager.updatePageMeta(tabName);
    }
    
    // Refresh search index
    if (typeof SearchModule !== 'undefined') {
      SearchModule.refresh();
    }
    
    // Announce tab change to screen readers
    if (typeof AccessibilityManager !== 'undefined') {
      AccessibilityManager.announce(`Switched to ${tabName} tab`);
    }
    
    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    // Ensure AppState exists
    if (!window.AppState) {
      console.error('AppState not initialized! Check if state.js loaded.');
      return;
    }
    
    // Initialize core systems
    if (typeof PerformanceOptimizer !== 'undefined') {
      PerformanceOptimizer.init();
    }
    
    if (typeof AccessibilityManager !== 'undefined') {
      AccessibilityManager.init();
    }
    
    if (typeof SEOManager !== 'undefined') {
      SEOManager.init();
    }
    
    if (typeof MicroInteractions !== 'undefined') {
      MicroInteractions.init();
    }
    
    if (typeof AccordionManager !== 'undefined') {
      AccordionManager.init();
    }
    
    // Initialize advanced features
    if (typeof CommandPalette !== 'undefined') {
      CommandPalette.init();
    }
    
    if (typeof NotificationCenter !== 'undefined') {
      NotificationCenter.init();
    }
    
    if (typeof FAB !== 'undefined') {
      FAB.init();
    }
    
    // Initialize search
    if (typeof SearchModule !== 'undefined') {
      SearchModule.init();
    }
    
    // Initialize streak display
    if (typeof updateStreak === 'function') {
      updateStreak();
    }

    // Initialize tab navigation
    initTabs();

    // Check if onboarding should be shown
    if (typeof OnboardingModule !== 'undefined' && OnboardingModule.shouldShowOnboarding()) {
      OnboardingModule.init();
    }

    // Initialize the first tab (Today)
    if (modules.today) {
      modules.today.init();
    }
    
    // Show keyboard shortcuts hint
    setTimeout(() => {
      const hasSeenHint = localStorage.getItem('bloom_shortcuts_hint');
      if (!hasSeenHint && typeof showToast === 'function') {
        showToast('💡 Press ? for shortcuts or ⌘K for command palette');
        localStorage.setItem('bloom_shortcuts_hint', 'true');
      }
    }, 3000);
  }

  return { init };
})();

// Bug #2 fix: Loader controlled by JS, waits for all resources
window.addEventListener('load', () => {
  // Wait a bit to ensure fonts are loaded
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('fade-out');
      loader.addEventListener('transitionend', () => {
        loader.style.display = 'none';
      }, { once: true });
    }
  }, 1200);
});

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
