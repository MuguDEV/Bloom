// Theme initialization - MUST run synchronously in <head> before any CSS or DOM
(function() {
  const saved = localStorage.getItem('bloom_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (saved === 'dark' || (!saved && prefersDark)) {
    document.documentElement.classList.add('dark');
    if (!saved) {
      localStorage.setItem('bloom_theme', 'dark');
    }
  } else if (!saved) {
    localStorage.setItem('bloom_theme', 'light');
  }
})();

// Theme toggle function (called after DOM loads)
function initThemeToggle() {
  const toggle = document.getElementById('darkModeToggle');
  if (!toggle) return;
  
  const currentTheme = localStorage.getItem('bloom_theme');
  toggle.checked = currentTheme === 'dark';
  
  toggle.addEventListener('change', () => {
    toggleTheme();
  });
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  const newTheme = isDark ? 'light' : 'dark';
  
  localStorage.setItem('bloom_theme', newTheme);
  document.documentElement.classList.toggle('dark');
  
  // Update toggle if it exists
  const toggle = document.getElementById('darkModeToggle');
  if (toggle) {
    toggle.checked = !isDark;
  }
  
  // Announce to screen readers
  if (typeof AccessibilityManager !== 'undefined') {
    AccessibilityManager.announce(`Switched to ${newTheme} mode`);
  }
}

function getCurrentTheme() {
  return localStorage.getItem('bloom_theme') || 'light';
}
