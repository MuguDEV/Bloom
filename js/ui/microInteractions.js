// Micro-interactions and UI feedback

const MicroInteractions = (() => {
  // Ripple effect on buttons
  function addRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      animation: ripple 0.6s ease-out;
    `;

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  }

  // Button press feedback
  function addButtonFeedback() {
    document.addEventListener('click', (e) => {
      const button = e.target.closest('button, .btn, .mood-btn, .habit-item, .goal-chip');
      if (button && !button.disabled) {
        addRippleEffect(button, e);
        
        // Haptic feedback on mobile
        if ('vibrate' in navigator) {
          navigator.vibrate(10);
        }
      }
    });
  }

  // Hover lift effect
  function addHoverLift() {
    const liftElements = document.querySelectorAll('.card, .snack-card, .achievement-card, .history-item');
    
    liftElements.forEach(element => {
      element.addEventListener('mouseenter', () => {
        element.style.transform = 'translateY(-4px)';
      });
      
      element.addEventListener('mouseleave', () => {
        element.style.transform = 'translateY(0)';
      });
    });
  }

  // Shake animation for errors
  function shake(element) {
    element.classList.add('shake');
    setTimeout(() => element.classList.remove('shake'), 500);
  }

  // Pulse animation for attention
  function pulse(element, duration = 1000) {
    element.classList.add('pulse');
    setTimeout(() => element.classList.remove('pulse'), duration);
  }

  // Success checkmark animation
  function showSuccessCheck(element) {
    const check = document.createElement('div');
    check.className = 'success-check';
    check.innerHTML = '✓';
    element.appendChild(check);
    
    setTimeout(() => {
      check.classList.add('show');
    }, 10);
    
    setTimeout(() => {
      check.classList.remove('show');
      setTimeout(() => check.remove(), 300);
    }, 1500);
  }

  // Loading spinner
  function showSpinner(element, size = 'medium') {
    const spinner = document.createElement('div');
    spinner.className = `spinner spinner-${size}`;
    spinner.innerHTML = '<div class="spinner-circle"></div>';
    element.appendChild(spinner);
    return spinner;
  }

  function hideSpinner(spinner) {
    if (spinner && spinner.parentNode) {
      spinner.classList.add('fade-out');
      setTimeout(() => spinner.remove(), 300);
    }
  }

  // Progress bar animation
  function animateProgressBar(element, targetWidth, duration = 1000) {
    const startWidth = parseFloat(element.style.width) || 0;
    const startTime = performance.now();

    function animate(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentWidth = startWidth + (targetWidth - startWidth) * eased;
      
      element.style.width = `${currentWidth}%`;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);
  }

  // Number counter animation
  function animateNumber(element, targetNumber, duration = 1000, decimals = 0) {
    const startNumber = parseFloat(element.textContent) || 0;
    const startTime = performance.now();

    function animate(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentNumber = startNumber + (targetNumber - startNumber) * eased;
      
      element.textContent = currentNumber.toFixed(decimals);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);
  }

  // Stagger animation for lists
  function staggerAnimation(elements, delay = 50) {
    elements.forEach((element, index) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(20px)';
      
      setTimeout(() => {
        element.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
      }, index * delay);
    });
  }

  // Tooltip system
  function initTooltips() {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    document.body.appendChild(tooltip);

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (target) {
        const text = target.dataset.tooltip;
        tooltip.textContent = text;
        tooltip.classList.add('show');
        
        const rect = target.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 10}px`;
      }
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (target) {
        tooltip.classList.remove('show');
      }
    });
  }

  // Smooth height transition
  function smoothHeightTransition(element, callback) {
    const startHeight = element.offsetHeight;
    element.style.height = `${startHeight}px`;
    element.style.overflow = 'hidden';
    element.style.transition = 'height 0.3s ease-out';

    requestAnimationFrame(() => {
      callback();
      
      requestAnimationFrame(() => {
        const endHeight = element.scrollHeight;
        element.style.height = `${endHeight}px`;
        
        setTimeout(() => {
          element.style.height = '';
          element.style.overflow = '';
          element.style.transition = '';
        }, 300);
      });
    });
  }

  // Initialize all micro-interactions
  function init() {
    addButtonFeedback();
    initTooltips();
    
    // Re-apply hover lift when new elements are added
    const observer = new MutationObserver(() => {
      addHoverLift();
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  return {
    init,
    shake,
    pulse,
    showSuccessCheck,
    showSpinner,
    hideSpinner,
    animateProgressBar,
    animateNumber,
    staggerAnimation,
    smoothHeightTransition,
    addRippleEffect
  };
})();

window.MicroInteractions = MicroInteractions;
