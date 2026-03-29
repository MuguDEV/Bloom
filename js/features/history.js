// History tab with filtering and export

const HistoryModule = (() => {
  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('history');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <h2>History 📅</h2>
        <div class="select-group">
          <div class="form-group">
            <label>Filter by Mood</label>
            <select id="historyFilter">
              <option value="all">All Moods</option>
              <option value="happy">Happy</option>
              <option value="stressed">Stressed</option>
              <option value="tired">Tired</option>
              <option value="sad">Sad</option>
              <option value="anxious">Anxious</option>
              <option value="energetic">Energetic</option>
            </select>
          </div>
          <div class="form-group">
            <label>From Date</label>
            <input type="date" id="historyFromDate">
          </div>
          <div class="form-group">
            <label>To Date</label>
            <input type="date" id="historyToDate">
          </div>
        </div>
        <button class="btn btn-secondary" id="exportDataBtn">Export All Data (JSON)</button>
      </div>
      <div class="history-list" id="historyList"></div>
    `;

    attachEventListeners();
    renderHistory();
  }

  function attachEventListeners() {
    // Filter change
    document.getElementById('historyFilter')?.addEventListener('change', renderHistory);
    document.getElementById('historyFromDate')?.addEventListener('change', renderHistory);
    document.getElementById('historyToDate')?.addEventListener('change', renderHistory);

    // Export button
    const exportBtn = document.getElementById('exportDataBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const data = {
          profile: getProfile(),
          logs: getLogs(),
          xp: getLS('bloom_xp', 0),
          customHabits: getLS('bloom_custom_habits', []),
          favorites: getLS('bloom_fav_snacks', []),
          chatHistory: getLS('bloom_chat_history', []),
          exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bloom-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        showToast('Data exported successfully!');
      });
    }
  }

  function renderHistory() {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;

    let logs = getLogs();
    
    // Apply filters
    const moodFilter = document.getElementById('historyFilter')?.value;
    const fromDate = document.getElementById('historyFromDate')?.value;
    const toDate = document.getElementById('historyToDate')?.value;

    if (moodFilter && moodFilter !== 'all') {
      logs = logs.filter(log => log.mood === moodFilter);
    }

    if (fromDate) {
      logs = logs.filter(log => log.date >= fromDate);
    }

    if (toDate) {
      logs = logs.filter(log => log.date <= toDate);
    }

    if (logs.length === 0) {
      historyList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📅</div>
          <div class="empty-state-text">No entries found</div>
        </div>
      `;
      return;
    }

    historyList.innerHTML = '';
    
    logs.forEach(log => {
      const item = document.createElement('div');
      item.className = 'history-item';
      
      const moodEmoji = {
        happy: '😊',
        stressed: '😫',
        tired: '😴',
        sad: '😔',
        anxious: '😰',
        energetic: '⚡'
      };

      const habitCount = log.habits?.length || 0;
      const waterCount = log.water || 0;

      item.innerHTML = `
        <div class="history-header">
          <div class="history-date">${formatDate(log.date)}</div>
          <div class="history-mood">${moodEmoji[log.mood] || '😐'} ${log.mood}</div>
        </div>
        <div class="history-summary">
          ${habitCount} habits • ${waterCount}/8 water • ${log.xp || 0} XP earned
        </div>
        <div class="history-details">
          <p><strong>Intensity:</strong> ${log.intensity}/5</p>
          <p><strong>Energy:</strong> ${log.energy}/10 | <strong>Pain:</strong> ${log.pain}/10</p>
          ${log.habits && log.habits.length > 0 ? `<p><strong>Habits:</strong> ${log.habits.join(', ')}</p>` : ''}
          ${log.note ? `<p><strong>Journal:</strong> ${log.note}</p>` : ''}
          ${log.aiTip ? `<p><strong>AI Tip:</strong> ${log.aiTip}</p>` : ''}
          ${log.bmi ? `<p><strong>BMI:</strong> ${log.bmi}</p>` : ''}
        </div>
      `;

      item.addEventListener('click', () => {
        item.classList.toggle('expanded');
      });

      historyList.appendChild(item);
    });
  }

  function refresh() {
    renderHistory();
  }

  return { init, refresh };
})();
