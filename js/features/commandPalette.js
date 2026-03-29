// Command Palette (CMD+K / CTRL+K)

const CommandPalette = (() => {
  let isOpen = false;
  let commands = [];
  let filteredCommands = [];
  let selectedIndex = 0;

  function init() {
    buildCommands();
    createPaletteUI();
    attachKeyboardShortcut();
  }

  function buildCommands() {
    commands = [
      // Navigation
      { id: 'nav-today', name: 'Go to Today', icon: '📝', action: () => switchToTab('today'), category: 'Navigation' },
      { id: 'nav-dashboard', name: 'Go to Dashboard', icon: '📊', action: () => switchToTab('dashboard'), category: 'Navigation' },
      { id: 'nav-snacks', name: 'Go to AI Snack Advisor', icon: '🍎', action: () => switchToTab('snacks'), category: 'Navigation' },
      { id: 'nav-meals', name: 'Go to AI Meal Planner', icon: '🥗', action: () => switchToTab('meals'), category: 'Navigation' },
      { id: 'nav-coach', name: 'Go to AI Mood Coach', icon: '💬', action: () => switchToTab('coach'), category: 'Navigation' },
      { id: 'nav-history', name: 'Go to History', icon: '📅', action: () => switchToTab('history'), category: 'Navigation' },
      { id: 'nav-achievements', name: 'Go to Achievements', icon: '🏆', action: () => switchToTab('achievements'), category: 'Navigation' },
      { id: 'nav-profile', name: 'Go to Profile & Settings', icon: '⚙️', action: () => switchToTab('profile'), category: 'Navigation' },
      
      // Actions
      { id: 'action-save', name: 'Save Today\'s Entry', icon: '💾', action: () => document.getElementById('saveTodayBtn')?.click(), category: 'Actions' },
      { id: 'action-ai-tip', name: 'Get AI Tip', icon: '💡', action: () => document.getElementById('getAiTipBtn')?.click(), category: 'Actions' },
      { id: 'action-breathing', name: 'Start Breathing Exercise', icon: '🧘', action: () => BreathingExercise?.show(), category: 'Actions' },
      { id: 'action-export', name: 'Export Data', icon: '📥', action: () => document.getElementById('exportDataBtn')?.click(), category: 'Actions' },
      
      // Theme
      { id: 'theme-toggle', name: 'Toggle Dark Mode', icon: '🌓', action: () => toggleTheme(), category: 'Theme' },
      { id: 'theme-light', name: 'Switch to Light Mode', icon: '☀️', action: () => { if (getCurrentTheme() === 'dark') toggleTheme(); }, category: 'Theme' },
      { id: 'theme-dark', name: 'Switch to Dark Mode', icon: '🌙', action: () => { if (getCurrentTheme() === 'light') toggleTheme(); }, category: 'Theme' },
      
      // Help
      { id: 'help-shortcuts', name: 'Show Keyboard Shortcuts', icon: '⌨️', action: () => AccessibilityManager?.showShortcutsModal(), category: 'Help' },
      { id: 'help-search', name: 'Focus Search', icon: '🔍', action: () => document.getElementById('globalSearch')?.focus(), category: 'Help' }
    ];
  }

  function switchToTab(tabName) {
    const tabBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (tabBtn) tabBtn.click();
  }

  function createPaletteUI() {
    const palette = document.createElement('div');
    palette.id = 'commandPalette';
    palette.className = 'command-palette';
    palette.innerHTML = `
      <div class="command-palette-backdrop"></div>
      <div class="command-palette-container">
        <div class="command-palette-header">
          <div class="command-palette-search">
            <span class="command-palette-icon">🔍</span>
            <input 
              type="text" 
              id="commandPaletteInput" 
              placeholder="Type a command or search..."
              autocomplete="off"
              spellcheck="false"
            />
            <kbd class="command-palette-hint">ESC</kbd>
          </div>
        </div>
        <div class="command-palette-results" id="commandPaletteResults"></div>
        <div class="command-palette-footer">
          <div class="command-palette-shortcuts">
            <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
            <span><kbd>↵</kbd> Select</span>
            <span><kbd>ESC</kbd> Close</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(palette);

    attachPaletteListeners();
  }

  function attachKeyboardShortcut() {
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggle();
      }
    });
  }

  function attachPaletteListeners() {
    const input = document.getElementById('commandPaletteInput');
    const backdrop = document.querySelector('.command-palette-backdrop');

    if (input) {
      input.addEventListener('input', (e) => {
        filterCommands(e.target.value);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selectedIndex = Math.min(selectedIndex + 1, filteredCommands.length - 1);
          renderResults();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selectedIndex = Math.max(selectedIndex - 1, 0);
          renderResults();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          executeCommand(filteredCommands[selectedIndex]);
        } else if (e.key === 'Escape') {
          close();
        }
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', close);
    }
  }

  function toggle() {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }

  function open() {
    isOpen = true;
    const palette = document.getElementById('commandPalette');
    if (palette) {
      palette.classList.add('active');
      setTimeout(() => {
        document.getElementById('commandPaletteInput')?.focus();
      }, 100);
    }
    filterCommands('');
    
    if (typeof AccessibilityManager !== 'undefined') {
      AccessibilityManager.trapFocus(palette.querySelector('.command-palette-container'));
    }
  }

  function close() {
    isOpen = false;
    const palette = document.getElementById('commandPalette');
    if (palette) {
      palette.classList.remove('active');
    }
    
    const input = document.getElementById('commandPaletteInput');
    if (input) {
      input.value = '';
    }
    
    if (typeof AccessibilityManager !== 'undefined') {
      AccessibilityManager.releaseFocusTrap();
    }
  }

  function filterCommands(query) {
    selectedIndex = 0;
    
    if (!query.trim()) {
      filteredCommands = commands;
    } else {
      const lowerQuery = query.toLowerCase();
      filteredCommands = commands.filter(cmd => 
        cmd.name.toLowerCase().includes(lowerQuery) ||
        cmd.category.toLowerCase().includes(lowerQuery)
      );
    }
    
    renderResults();
  }

  function renderResults() {
    const resultsContainer = document.getElementById('commandPaletteResults');
    if (!resultsContainer) return;

    if (filteredCommands.length === 0) {
      resultsContainer.innerHTML = `
        <div class="command-palette-empty">
          <div class="empty-state-icon">🔍</div>
          <div>No commands found</div>
        </div>
      `;
      return;
    }

    // Group by category
    const grouped = {};
    filteredCommands.forEach(cmd => {
      if (!grouped[cmd.category]) {
        grouped[cmd.category] = [];
      }
      grouped[cmd.category].push(cmd);
    });

    let html = '';
    Object.keys(grouped).forEach(category => {
      html += `<div class="command-palette-category">${category}</div>`;
      grouped[category].forEach((cmd, index) => {
        const globalIndex = filteredCommands.indexOf(cmd);
        const isSelected = globalIndex === selectedIndex;
        html += `
          <div class="command-palette-item ${isSelected ? 'selected' : ''}" data-index="${globalIndex}">
            <span class="command-item-icon">${cmd.icon}</span>
            <span class="command-item-name">${cmd.name}</span>
          </div>
        `;
      });
    });

    resultsContainer.innerHTML = html;

    // Add click handlers
    resultsContainer.querySelectorAll('.command-palette-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.dataset.index);
        executeCommand(filteredCommands[index]);
      });
    });

    // Scroll selected into view
    const selectedItem = resultsContainer.querySelector('.command-palette-item.selected');
    if (selectedItem) {
      selectedItem.scrollIntoView({ block: 'nearest' });
    }
  }

  function executeCommand(command) {
    if (!command) return;
    
    close();
    
    setTimeout(() => {
      try {
        command.action();
        if (typeof AccessibilityManager !== 'undefined') {
          AccessibilityManager.announce(`Executed: ${command.name}`);
        }
      } catch (error) {
        console.error('Command execution failed:', error);
        showToast('Command failed to execute');
      }
    }, 100);
  }

  return { init, toggle, open, close };
})();

window.CommandPalette = CommandPalette;
