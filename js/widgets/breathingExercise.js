// Box Breathing Exercise Widget

const BreathingExercise = (() => {
  let isActive = false;
  let currentCycle = 0;
  let currentPhase = 0;
  const totalCycles = 4;
  const phases = ['Breathe In', 'Hold', 'Breathe Out', 'Hold'];
  const phaseDuration = 4000; // 4 seconds

  function show() {
    if (isActive) return;

    const overlay = document.createElement('div');
    overlay.id = 'breathing-overlay';
    overlay.className = 'breathing-overlay';
    overlay.innerHTML = `
      <div class="breathing-container">
        <button class="breathing-close" aria-label="Close breathing exercise">✕</button>
        <h2>Box Breathing</h2>
        <p class="breathing-subtitle">Follow the circle and breathe</p>
        
        <div class="breathing-circle-container">
          <div class="breathing-circle" id="breathingCircle">
            <div class="breathing-text" id="breathingText">Get Ready...</div>
          </div>
        </div>
        
        <div class="breathing-progress">
          <span id="breathingCycle">Cycle 0 / ${totalCycles}</span>
        </div>
        
        <div class="breathing-controls">
          <button class="btn" id="breathingStart">Start</button>
          <button class="btn btn-secondary" id="breathingStop" style="display:none;">Stop</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    attachEventListeners();
  }

  function attachEventListeners() {
    document.querySelector('.breathing-close')?.addEventListener('click', close);
    document.getElementById('breathingStart')?.addEventListener('click', start);
    document.getElementById('breathingStop')?.addEventListener('click', stop);
    
    // Click overlay to close
    document.getElementById('breathing-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'breathing-overlay') {
        close();
      }
    });

    // ESC to close
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        close();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }

  function start() {
    isActive = true;
    currentCycle = 0;
    currentPhase = 0;

    document.getElementById('breathingStart').style.display = 'none';
    document.getElementById('breathingStop').style.display = 'inline-block';

    runCycle();
  }

  function stop() {
    isActive = false;
    document.getElementById('breathingStart').style.display = 'inline-block';
    document.getElementById('breathingStop').style.display = 'none';
    document.getElementById('breathingText').textContent = 'Paused';
    document.getElementById('breathingCircle').className = 'breathing-circle';
  }

  function runCycle() {
    if (!isActive) return;

    if (currentCycle >= totalCycles) {
      complete();
      return;
    }

    runPhase();
  }

  function runPhase() {
    if (!isActive) return;

    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    const cycleDisplay = document.getElementById('breathingCycle');

    text.textContent = phases[currentPhase];
    cycleDisplay.textContent = `Cycle ${currentCycle + 1} / ${totalCycles}`;

    // Apply animation class
    circle.className = 'breathing-circle';
    
    if (currentPhase === 0) {
      circle.classList.add('expand');
    } else if (currentPhase === 2) {
      circle.classList.add('contract');
    }

    setTimeout(() => {
      currentPhase++;
      
      if (currentPhase >= phases.length) {
        currentPhase = 0;
        currentCycle++;
      }

      runCycle();
    }, phaseDuration);
  }

  function complete() {
    isActive = false;
    const text = document.getElementById('breathingText');
    const circle = document.getElementById('breathingCircle');
    
    text.textContent = 'Complete! 🌸';
    circle.className = 'breathing-circle complete';
    
    document.getElementById('breathingStart').style.display = 'inline-block';
    document.getElementById('breathingStop').style.display = 'none';

    // Track breathing exercise completion
    const count = getLS('bloom_breathing_count', 0);
    setLS('bloom_breathing_count', count + 1);
    
    showToast('Breathing exercise complete! Well done! 🧘');
    
    // Check achievements
    if (typeof AchievementsModule !== 'undefined') {
      AchievementsModule.checkAchievements();
    }
    
    setTimeout(() => {
      close();
    }, 2000);
  }

  function close() {
    isActive = false;
    const overlay = document.getElementById('breathing-overlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => overlay.remove(), 300);
    }
  }

  return { show };
})();
