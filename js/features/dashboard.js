// Dashboard tab - Bug #3 fix: properly destroy charts

const DashboardModule = (() => {
  let initialized = false;

  function destroyChart(chartKey) {
    if (window.bloomCharts[chartKey]) {
      window.bloomCharts[chartKey].destroy();
      window.bloomCharts[chartKey] = null;
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('dashboard');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <div class="level-progress">
          <div class="level-info">
            <span id="levelTitle">Seedling - Level 1</span>
            <span id="xpDisplay">0 / 100 XP</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" id="progressFill" style="width: 0%">0%</div>
          </div>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-value" id="statDays">0</div>
          <div class="stat-label">Days Logged</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" id="statStreak">0</div>
          <div class="stat-label">Current Streak 🔥</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" id="statHabitRate">0%</div>
          <div class="stat-label">Habit Rate</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" id="statAvgMood">0.0</div>
          <div class="stat-label">Avg Mood Score</div>
        </div>
      </div>

      <div class="chart-container">
        <h3>Mood Distribution (All Time)</h3>
        <div class="chart-wrapper">
          <canvas id="moodChart"></canvas>
        </div>
      </div>

      <div class="chart-container">
        <h3>Energy & Pain Levels (7 Days)</h3>
        <div class="chart-wrapper">
          <canvas id="energyPainChart"></canvas>
        </div>
      </div>

      <div class="card">
        <button class="btn" id="weeklySummaryBtn">Get AI Weekly Summary</button>
        <div id="weeklySummaryContainer"></div>
      </div>
    `;

    refresh();
  }

  function refresh() {
    updateStats();
    renderCharts();
    attachEventListeners();
  }

  function attachEventListeners() {
    const summaryBtn = document.getElementById('weeklySummaryBtn');
    if (!summaryBtn) return;

    summaryBtn.addEventListener('click', async () => {
      // API key check removed - using default key if user hasn't set one
      
      if (logs.length === 0) {
        showToast('No data yet. Track for a few days first!');
        return;
      }

      // Check cache (24h)
      const cacheKey = 'bloom_weekly_summary';
      if (isCacheValid(cacheKey, 24)) {
        const cachedSummary = getCachedResponse(cacheKey);
        displayWeeklySummary(cachedSummary);
        showToast('Summary loaded from cache');
        return;
      }

      summaryBtn.disabled = true;
      summaryBtn.textContent = 'Generating...';

      try {
        const logs = getLogs().slice(0, 7);
        const profile = getProfile();
        
        const systemPrompt = `You are a wellness analyst. User: ${profile.name}. Analyze the last 7 days of wellness data and provide insights.`;
        const userPrompt = `Here's my last 7 days: ${JSON.stringify(logs)}. Give me a brief weekly summary with 3 key insights and 2 actionable recommendations. Keep it under 150 words, warm and encouraging.`;

        const summary = await callGroqAPI([
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ], {
          model: MODELS.primary,
          maxTokens: 800,
          temperature: 0.5
        });

        setCachedResponse(cacheKey, summary);
        displayWeeklySummary(summary);
      } catch (error) {
        showToast(handleAPIError(error));
        
        // Fallback summary
        const logs = getLogs().slice(0, 7);
        const avgMood = logs.length > 0 ? 'moderate' : 'unknown';
        const fallback = `This week you logged ${logs.length} days. Keep building that consistency! Focus on maintaining your habits and staying hydrated. Small daily actions create lasting change.`;
        displayWeeklySummary(fallback);
      } finally {
        summaryBtn.disabled = false;
        summaryBtn.textContent = 'Get AI Weekly Summary';
      }
    });
  }

  function displayWeeklySummary(summary) {
    const container = document.getElementById('weeklySummaryContainer');
    if (container) {
      container.innerHTML = `<div class="ai-tip-box" style="margin-top: 1.5rem;">${summary}</div>`;
    }
  }

  function updateStats() {
    const logs = getLogs();
    const levelInfo = getLevelInfo();
    const streak = getStreak();

    document.getElementById('levelTitle').textContent = `${levelInfo.title} - Level ${levelInfo.level}`;
    document.getElementById('xpDisplay').textContent = `${levelInfo.currentXP} / 100 XP`;
    
    const progressPercent = levelInfo.currentXP;
    const progressFill = document.getElementById('progressFill');
    progressFill.style.width = `${progressPercent}%`;
    progressFill.textContent = `${progressPercent}%`;

    document.getElementById('statDays').textContent = logs.length;
    document.getElementById('statStreak').textContent = streak;

    // Calculate habit rate
    const totalHabits = logs.reduce((sum, log) => sum + (log.habits?.length || 0), 0);
    const possibleHabits = logs.length * 8;
    const habitRate = possibleHabits > 0 ? Math.round((totalHabits / possibleHabits) * 100) : 0;
    document.getElementById('statHabitRate').textContent = `${habitRate}%`;

    // Calculate avg mood score
    const MOOD_SCORES = { happy: 5, energetic: 5, tired: 3, stressed: 2, anxious: 2, sad: 1 };
    const moodScores = logs.map(log => MOOD_SCORES[log.mood] || 3);
    const avgMood = moodScores.length > 0 ? (moodScores.reduce((a, b) => a + b, 0) / moodScores.length).toFixed(1) : 0;
    document.getElementById('statAvgMood').textContent = avgMood;
  }

  function renderCharts() {
    if (typeof Chart === 'undefined') return;

    const logs = getLogs();
    
    // Bug #3 fix: Destroy existing charts before creating new ones
    destroyChart('mood');
    destroyChart('moodTrend');
    destroyChart('energyPain');

    // Mood distribution chart
    const moodCounts = {};
    logs.forEach(log => {
      moodCounts[log.mood] = (moodCounts[log.mood] || 0) + 1;
    });

    const moodCtx = document.getElementById('moodChart');
    if (moodCtx) {
      window.bloomCharts.mood = new Chart(moodCtx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(moodCounts),
          datasets: [{
            data: Object.values(moodCounts),
            backgroundColor: ['#4a8a5f', '#c97b84', '#d4956a', '#6a9ec9', '#9b8ec4', '#e8c09a']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' }
          }
        }
      });
    }

    // 7-day mood trend
    const last7Days = logs.slice(0, 7).reverse();
    const MOOD_SCORES = { happy: 5, energetic: 5, tired: 3, stressed: 2, anxious: 2, sad: 1 };
    const trendData = last7Days.map(log => MOOD_SCORES[log.mood] || 3);
    const trendLabels = last7Days.map(log => new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

    const trendCtx = document.getElementById('moodTrendChart');
    if (trendCtx) {
      window.bloomCharts.moodTrend = new Chart(trendCtx, {
        type: 'line',
        data: {
          labels: trendLabels,
          datasets: [{
            label: 'Mood Score',
            data: trendData,
            borderColor: '#2d5c3e',
            backgroundColor: 'rgba(45, 92, 62, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              max: 5
            }
          }
        }
      });
    }

    // Energy & Pain chart
    const energyData = last7Days.map(log => log.energy || 5);
    const painData = last7Days.map(log => log.pain || 1);

    const energyPainCtx = document.getElementById('energyPainChart');
    if (energyPainCtx) {
      window.bloomCharts.energyPain = new Chart(energyPainCtx, {
        type: 'line',
        data: {
          labels: trendLabels,
          datasets: [
            {
              label: 'Energy',
              data: energyData,
              borderColor: '#4a8a5f',
              backgroundColor: 'rgba(74, 138, 95, 0.1)',
              tension: 0.4
            },
            {
              label: 'Pain',
              data: painData,
              borderColor: '#c97b84',
              backgroundColor: 'rgba(201, 123, 132, 0.1)',
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              max: 10
            }
          }
        }
      });
    }
  }

  return { init, refresh };
})();
