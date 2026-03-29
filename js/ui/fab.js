// Floating Action Button (FAB) with Quick Actions

const FAB = (() => {
  let isMenuOpen = false;

  function init() {
    createFAB();
    attachListeners();
  }

  function createFAB() {
    const fab = document.createElement('button');
    fab.id = 'fab';
    fab.className = 'fab';
    fab.innerHTML = '✨';
    fab.setAttribute('aria-label', 'Quick actions menu');
    fab.setAttribute('title', 'Quick Actions');
    
    const menu = document.createElement('div');
    menu.id = 'fabMenu';
    menu.className = 'fab-menu';
    menu.innerHTML = `
      <div class="fab-menu-item" data-action="breathing">
        <span class="fab-menu-item-icon">🧘</span>
        <span class="fab-menu-item-label">Breathing Exercise</span>
      </div>
      <div class="fab-menu-item" data-action="save">
        <span class="fab-menu-item-icon">💾</span>
        <span class="fab-menu-item-label">Save Entry</span>
      </div>
      <div class="fab-menu-item" data-action="tip">
        <span class="fab-menu-item-icon">💡</span>
        <span class="fab-menu-item-label">Get AI Tip</span>
      </div>
      <div class="fab-menu-item" data-action="search">
        <span class="fab-menu-item-icon">🔍</span>
        <span class="fab-menu-item-label">Search</span>
      </div>
    `;
    
    document.body.appendChild(fab);
    document.body.appendChild(menu);
  }

  function attachListeners() {
    const fab = document.getElementById('fab');
    const menu = document.getElementById('fabMenu');

    if (fab) {
      fab.addEventListener('click', toggleMenu);
    }

    if (menu) {
      menu.querySelectorAll('.fab-menu-item').forEach(item => {
        item.addEventListener('click', () => {
          const action = item.dataset.action;
          handleAction(action);
          closeMenu();
        });
      });
    }

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (isMenuOpen && !e.target.closest('.fab') && !e.target.closest('.fab-menu')) {
        closeMenu();
      }
    });
  }

  function toggleMenu() {
    if (isMenuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  function openMenu() {
    isMenuOpen = true;
    const menu = document.getElementById('fabMenu');
    const fab = document.getElementById('fab');
    
    if (menu) menu.classList.add('active');
    if (fab) fab.innerHTML = '✕';
  }

  function closeMenu() {
    isMenuOpen = false;
    const menu = document.getElementById('fabMenu');
    const fab = document.getElementById('fab');
    
    if (menu) menu.classList.remove('active');
    if (fab) fab.innerHTML = '✨';
  }

  function handleAction(action) {
    switch (action) {
      case 'breathing':
        if (typeof BreathingExercise !== 'undefined') {
          BreathingExercise.show();
        } else {
          showToast('Breathing exercise not available');
        }
        break;
      
      case 'save':
        const saveBtn = document.getElementById('saveTodayBtn');
        if (saveBtn) {
          saveBtn.click();
        } else {
          showToast('Please go to Today tab to save');
        }
        break;
      
      case 'tip':
        const tipBtn = document.getElementById('getAiTipBtn');
        if (tipBtn) {
          tipBtn.click();
        } else {
          showToast('Please go to Today tab for AI tips');
        }
        break;
      
      case 'search':
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
          searchInput.focus();
        }
        break;
      
      default:
        showToast('Action not available');
    }
  }

  return { init, toggleMenu, openMenu, closeMenu };
})();

window.FAB = FAB;
