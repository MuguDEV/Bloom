// Accessibility enhancements

const AccessibilityManager = (() => {
  let focusTrapStack = [];
  let lastFocusedElement = null;

  // Keyboard shortcuts
  const shortcuts = new Map();

  function registerShortcut(key, callback, description) {
    shortcuts.set(key.toLowerCase(), { callback, description });
  }

  function initKeyboardShortcuts() {
    // Register default shortcuts
    registerShortcut('?', showShortcutsModal, 'Show keyboard shortcuts');
    registerShortcut('t', () => switchToTab('today'), 'Go to Today tab');
    registerShortcut('d', () => switchToTab('dashboard'), 'Go to Dashboard');
    registerShortcut('h', () => switchToTab('history'), 'Go to History');
    registerShortcut('p', () => switchToTab('profile'), 'Go to Profile');
    registerShortcut('a', () => switchToTab('achievements'), 'Go to Achievements');
    registerShortcut('/', focusSearch, 'Focus search (if available)');
    registerShortcut('Escape', closeModals, 'Close modals/overlays');

    document.addEventListener('keydown', (e) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target.matches('input, textarea, select')) {
        if (e.key === 'Escape') {
          e.target.blur();
        }
        return;
      }

      const key = e.key.toLowerCase();
      if (shortcuts.has(key)) {
        e.preventDefault();
        shortcuts.get(key).callback();
      }
    });
  }

  function switchToTab(tabName) {
    const tabBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (tabBtn) {
      tabBtn.click();
      setTimeout(() => {
        if (tabBtn) tabBtn.focus();
      }, 100);
    }
  }

  function focusSearch() {
    const searchInput = document.querySelector('input[type="search"], input[placeholder*="search" i]');
    if (searchInput) {
      searchInput.focus();
    }
  }

  function closeModals() {
    // Close any open modals
    const modals = document.querySelectorAll('.modal.active, .breathing-overlay, .onboarding-overlay');
    modals.forEach(modal => {
      const closeBtn = modal.querySelector('[class*="close"], .btn-secondary');
      if (closeBtn) {
        closeBtn.click();
      }
    });
  }

  function showShortcutsModal() {
    const shortcutsList = Array.from(shortcuts.entries())
      .map(([key, { description }]) => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem;">
          <span>${description}</span>
          <kbd style="background: var(--cream-3); padding: 0.25rem 0.5rem; border-radius: 4px; font-family: monospace;">${key.toUpperCase()}</kbd>
        </div>
      `)
      .join('');

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
      <div class="modal-content" style="max-width: 500px;">
        <h2>⌨️ Keyboard Shortcuts</h2>
        <div style="margin: var(--space-6) 0;">
          ${shortcutsList}
        </div>
        <div class="modal-buttons">
          <button class="btn" onclick="this.closest('.modal').remove()">Got it!</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  // Focus trap for modals
  function trapFocus(element) {
    lastFocusedElement = document.activeElement;
    focusTrapStack.push(element);

    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    if (firstFocusable) {
      firstFocusable.focus();
    }

    const handleTabKey = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    };

    element.addEventListener('keydown', handleTabKey);
    element.dataset.focusTrapActive = 'true';
  }

  function releaseFocusTrap() {
    focusTrapStack.pop();
    if (lastFocusedElement) {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  // Skip to main content link
  function addSkipLink() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Skip to main content';
    skipLink.style.cssText = `
      position: absolute;
      top: -40px;
      left: 0;
      background: var(--sage);
      color: white;
      padding: 8px;
      text-decoration: none;
      z-index: 10000;
    `;
    skipLink.addEventListener('focus', () => {
      skipLink.style.top = '0';
    });
    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-40px';
    });
    document.body.insertBefore(skipLink, document.body.firstChild);

    // Add id to main if not present
    const main = document.querySelector('main');
    if (main && !main.id) {
      main.id = 'main';
    }
  }

  // Announce to screen readers
  function announce(message, priority = 'polite') {
    const announcer = document.getElementById('aria-announcer') || createAnnouncer();
    announcer.setAttribute('aria-live', priority);
    announcer.textContent = message;
    
    // Clear after announcement
    setTimeout(() => {
      announcer.textContent = '';
    }, 1000);
  }

  function createAnnouncer() {
    const announcer = document.createElement('div');
    announcer.id = 'aria-announcer';
    announcer.className = 'sr-only';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcer);
    return announcer;
  }

  // Reduced motion preference
  function respectReducedMotion() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    if (prefersReducedMotion.matches) {
      document.documentElement.classList.add('reduce-motion');
    }

    prefersReducedMotion.addEventListener('change', (e) => {
      if (e.matches) {
        document.documentElement.classList.add('reduce-motion');
      } else {
        document.documentElement.classList.remove('reduce-motion');
      }
    });
  }

  // Initialize all accessibility features
  function init() {
    initKeyboardShortcuts();
    addSkipLink();
    createAnnouncer();
    respectReducedMotion();

    // Add focus visible class for better focus indicators
    document.addEventListener('mousedown', () => {
      document.body.classList.add('using-mouse');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.remove('using-mouse');
      }
    });
  }

  return {
    init,
    registerShortcut,
    trapFocus,
    releaseFocusTrap,
    announce,
    showShortcutsModal
  };
})();

// Make globally available
window.AccessibilityManager = AccessibilityManager;
