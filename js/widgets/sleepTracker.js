// Sleep Tracker Widget

const SleepTrackerWidget = (() => {
  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const today = new Date().toISOString().split('T')[0];
    const logs = getLogs();
    const todayLog = logs.find(l => l.date === today);
    const sleepData = todayLog?.sleep || null;

    container.innerHTML = `
      <div class="sleep-tracker-widget">
        <h3>Sleep Tracker 😴</h3>
        <div class="sleep-inputs">
          <div class="form-group">
            <label>Bedtime</label>
            <input type="time" id="sleepBedtime" value="${sleepData?.bedtime || ''}" aria-label="Bedtime">
          </div>
          <div class="form-group">
            <label>Wake Time</label>
            <input type="time" id="sleepWakeTime" value="${sleepData?.wakeTime || ''}" aria-label="Wake time">
          </div>
        </div>
        <div class="sleep-quality">
          <label>Sleep Quality</label>
          <div class="star-rating" id="sleepQuality">
            ${[1, 2, 3, 4, 5].map(star => `
              <span class="star ${sleepData?.quality >= star ? 'filled' : ''}" data-value="${star}">⭐</span>
            `).join('')}
          </div>
        </div>
        <div class="sleep-stats" id="sleepStats"></div>
      </div>
    `;

    attachEventListeners();
    updateSleepStats();
  }

  function attachEventListeners() {
    // Star rating
    document.querySelectorAll('.star').forEach(star => {
      star.addEventListener('click', () => {
        const value = parseInt(star.dataset.value);
        document.querySelectorAll('.star').forEach((s, i) => {
          s.classList.toggle('filled', i < value);
        });
        updateSleepData();
      });
    });

    // Time inputs
    document.getElementById('sleepBedtime')?.addEventListener('change', updateSleepData);
    document.getElementById('sleepWakeTime')?.addEventListener('change', updateSleepData);
  }

  function updateSleepData() {
    const bedtime = document.getElementById('sleepBedtime')?.value;
    const wakeTime = document.getElementById('sleepWakeTime')?.value;
    const quality = document.querySelectorAll('.star.filled').length;

    if (bedtime && wakeTime) {
      const duration = calculateSleepDuration(bedtime, wakeTime);
      
      window.AppState.todayData.sleep = {
        bedtime,
        wakeTime,
        duration,
        quality
      };

      updateSleepStats();
    }
  }

  function calculateSleepDuration(bedtime, wakeTime) {
    const [bedHour, bedMin] = bedtime.split(':').map(Number);
    const [wakeHour, wakeMin] = wakeTime.split(':').map(Number);

    let bedMinutes = bedHour * 60 + bedMin;
    let wakeMinutes = wakeHour * 60 + wakeMin;

    // If wake time is earlier than bedtime, add 24 hours
    if (wakeMinutes < bedMinutes) {
      wakeMinutes += 24 * 60;
    }

    const durationMinutes = wakeMinutes - bedMinutes;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    return { hours, minutes, total: durationMinutes };
  }

  function updateSleepStats() {
    const statsContainer = document.getElementById('sleepStats');
    if (!statsContainer) return;

    const sleepData = window.AppState.todayData.sleep;
    if (!sleepData || !sleepData.duration) {
      statsContainer.innerHTML = '';
      return;
    }

    const { hours, minutes } = sleepData.duration;
    const totalHours = hours + minutes / 60;
    
    let qualityText = 'Not rated';
    let qualityClass = '';
    let recommendation = '';

    if (sleepData.quality) {
      const qualities = ['Poor', 'Fair', 'Good', 'Great', 'Excellent'];
      qualityText = qualities[sleepData.quality - 1];
      qualityClass = sleepData.quality >= 4 ? 'good' : sleepData.quality >= 3 ? 'fair' : 'poor';
    }

    if (totalHours < 6) {
      recommendation = '⚠️ Try to get more sleep tonight';
    } else if (totalHours >= 7 && totalHours <= 9) {
      recommendation = '✅ Great sleep duration!';
    } else if (totalHours > 9) {
      recommendation = '💤 That\'s a lot of sleep!';
    }

    statsContainer.innerHTML = `
      <div class="sleep-stat">
        <span class="stat-label">Duration:</span>
        <span class="stat-value">${hours}h ${minutes}m</span>
      </div>
      <div class="sleep-stat">
        <span class="stat-label">Quality:</span>
        <span class="stat-value ${qualityClass}">${qualityText}</span>
      </div>
      ${recommendation ? `<div class="sleep-recommendation">${recommendation}</div>` : ''}
    `;
  }

  return { render };
})();
