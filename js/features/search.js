// Advanced search with autocomplete

const SearchModule = (() => {
  let searchIndex = [];
  let searchResults = [];

  function buildSearchIndex() {
    searchIndex = [];
    const logs = getLogs();
    const profile = getProfile();

    // Index logs with more detail
    logs.forEach((log, index) => {
      const habitNames = log.habits ? log.habits.map(h => {
        const habitMap = {
          'walk': 'Walk',
          'water': 'Water',
          'yoga': 'Yoga',
          'sleep': 'Sleep',
          'exercise': 'Exercise',
          'fruits': 'Fruits',
          'meditation': 'Meditation',
          'nojunk': 'No Junk Food'
        };
        return habitMap[h] || h;
      }).join(', ') : '';
      
      searchIndex.push({
        type: 'log',
        title: `${formatDate(log.date)} - ${log.mood}`,
        content: `${log.note || ''} ${habitNames}`,
        date: log.date,
        mood: log.mood,
        data: log,
        id: index
      });
    });

    // Index achievements
    if (typeof AchievementsModule !== 'undefined') {
      const achievements = getLS('bloom_achievements', []);
      achievements.forEach(id => {
        searchIndex.push({
          type: 'achievement',
          title: `Achievement: ${id.replace(/_/g, ' ')}`,
          content: 'Unlocked achievement',
          id: id
        });
      });
    }

    // Index profile data
    if (profile.name) {
      searchIndex.push({
        type: 'profile',
        title: 'Profile Settings',
        content: `${profile.name} ${profile.goals ? profile.goals.join(' ') : ''}`,
        data: profile
      });
    }

    // Index tabs/features
    const features = [
      { type: 'feature', title: 'Today Tab', content: 'Track your daily mood, habits, water intake, and journal', id: 'today' },
      { type: 'feature', title: 'Dashboard', content: 'View your wellness statistics and charts', id: 'dashboard' },
      { type: 'feature', title: 'Snacks', content: 'Get AI-powered snack recommendations', id: 'snacks' },
      { type: 'feature', title: 'Meals', content: 'Plan your meals with AI assistance', id: 'meals' },
      { type: 'feature', title: 'Coach', content: 'Chat with your AI mood coach', id: 'coach' },
      { type: 'feature', title: 'History', content: 'View your past entries and progress', id: 'history' },
      { type: 'feature', title: 'Achievements', content: 'See your unlocked achievements and badges', id: 'achievements' },
      { type: 'feature', title: 'Settings', content: 'Manage your profile and preferences', id: 'profile' }
    ];
    
    searchIndex.push(...features);
  }

  function search(query) {
    if (!query || query.length < 2) {
      return [];
    }

    const lowerQuery = query.toLowerCase();
    const results = [];

    searchIndex.forEach(item => {
      const titleMatch = item.title.toLowerCase().includes(lowerQuery);
      const contentMatch = item.content.toLowerCase().includes(lowerQuery);
      
      if (titleMatch || contentMatch) {
        const score = titleMatch ? 10 : 5;
        results.push({ ...item, score });
      }
    });

    // Sort by score
    results.sort((a, b) => b.score - a.score);
    
    return results.slice(0, 10);
  }

  function renderSearchUI() {
    // Check if search container already exists
    let searchContainer = document.querySelector('.search-container');
    if (searchContainer) {
      searchContainer.remove();
    }
    
    searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
      <div class="search-wrapper">
        <input 
          type="search" 
          id="globalSearch" 
          class="search-input" 
          placeholder="Search logs, achievements, and more... (Press / to focus)"
          aria-label="Global search"
          autocomplete="off"
        />
        <div class="search-icon">🔍</div>
        <div class="search-results" id="searchResults"></div>
      </div>
    `;

    // Insert after nav, before main
    const nav = document.querySelector('nav');
    const main = document.querySelector('main');
    if (nav && main) {
      nav.parentNode.insertBefore(searchContainer, main);
    }

    attachSearchListeners();
  }

  function attachSearchListeners() {
    const searchInput = document.getElementById('globalSearch');
    const searchResults = document.getElementById('searchResults');

    if (!searchInput) return;

    // Keyboard shortcut: Press "/" to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // Debounced search
    let debounceTimer;
    const debouncedSearch = (query) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const results = search(query);
        displayResults(results);
      }, 300);
    };

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value;
      if (query.length >= 2) {
        debouncedSearch(query);
      } else {
        searchResults.innerHTML = '';
        searchResults.classList.remove('show');
      }
    });

    searchInput.addEventListener('focus', () => {
      if (searchInput.value.length >= 2) {
        const results = search(searchInput.value);
        displayResults(results);
      }
    });

    // Close results when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper')) {
        searchResults.classList.remove('show');
      }
    });

    // Keyboard navigation
    searchInput.addEventListener('keydown', (e) => {
      const items = searchResults.querySelectorAll('.search-result-item');
      const activeItem = searchResults.querySelector('.search-result-item.active');
      let currentIndex = Array.from(items).indexOf(activeItem);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        currentIndex = Math.min(currentIndex + 1, items.length - 1);
        items.forEach((item, i) => {
          item.classList.toggle('active', i === currentIndex);
        });
        if (items[currentIndex]) {
          items[currentIndex].scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        currentIndex = Math.max(currentIndex - 1, 0);
        items.forEach((item, i) => {
          item.classList.toggle('active', i === currentIndex);
        });
        if (items[currentIndex]) {
          items[currentIndex].scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'Enter' && activeItem) {
        e.preventDefault();
        activeItem.click();
      } else if (e.key === 'Escape') {
        searchResults.classList.remove('show');
        searchInput.blur();
      }
    });
  }

  function displayResults(results) {
    const searchResults = document.getElementById('searchResults');
    if (!searchResults) return;

    if (results.length === 0) {
      searchResults.innerHTML = `
        <div class="search-no-results">
          <div class="empty-state-icon">🔍</div>
          <div>No results found</div>
        </div>
      `;
      searchResults.classList.add('show');
      return;
    }

    searchResults.innerHTML = results.map((result, index) => {
      const icon = getResultIcon(result.type);
      return `
        <div class="search-result-item ${index === 0 ? 'active' : ''}" data-type="${result.type}" data-id="${result.id}">
          <div class="search-result-icon">${icon}</div>
          <div class="search-result-content">
            <div class="search-result-title">${result.title}</div>
            ${result.content ? `<div class="search-result-snippet">${truncate(result.content, 60)}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    searchResults.classList.add('show');

    // Add click handlers
    searchResults.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        handleResultClick(item.dataset.type, item.dataset.id);
        searchResults.classList.remove('show');
        document.getElementById('globalSearch').value = '';
      });
    });
  }

  function getResultIcon(type) {
    const icons = {
      log: '📝',
      achievement: '🏆',
      profile: '👤',
      habit: '✅',
      mood: '😊',
      feature: '⭐'
    };
    return icons[type] || '📄';
  }

  function handleResultClick(type, id) {
    if (type === 'log') {
      // Switch to history tab and highlight the log
      const tabBtn = document.querySelector('[data-tab="history"]');
      if (tabBtn) {
        tabBtn.click();
        setTimeout(() => {
          const historyItems = document.querySelectorAll('.history-item');
          if (historyItems[id]) {
            historyItems[id].scrollIntoView({ behavior: 'smooth', block: 'center' });
            historyItems[id].classList.add('highlight');
            setTimeout(() => historyItems[id].classList.remove('highlight'), 2000);
          }
        }, 300);
      }
    } else if (type === 'achievement') {
      const tabBtn = document.querySelector('[data-tab="achievements"]');
      if (tabBtn) {
        tabBtn.click();
      }
    } else if (type === 'profile') {
      const tabBtn = document.querySelector('[data-tab="profile"]');
      if (tabBtn) {
        tabBtn.click();
      }
    } else if (type === 'feature') {
      // Navigate to the feature tab
      const tabBtn = document.querySelector(`[data-tab="${id}"]`);
      if (tabBtn) {
        tabBtn.click();
      }
    }
  }

  function truncate(text, length) {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
  }

  function init() {
    buildSearchIndex();
    renderSearchUI();
  }

  function refresh() {
    buildSearchIndex();
  }

  return { init, refresh, search };
})();

window.SearchModule = SearchModule;
