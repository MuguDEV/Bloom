// Achievements and Badges System

const AchievementsModule = (() => {
  const ACHIEVEMENTS = [
    // Beginner Achievements
    { id: 'first_entry', name: 'First Step', icon: '🌱', description: 'Log your first day', condition: () => getLogs().length >= 1 },
    { id: 'first_week', name: 'Week Warrior', icon: '🔥', description: '7-day streak', condition: () => getStreak() >= 7 },
    { id: 'first_month', name: 'Monthly Master', icon: '🏆', description: '30-day streak', condition: () => getStreak() >= 30 },
    
    // Level Achievements
    { id: 'level_2', name: 'Growing Strong', icon: '🌿', description: 'Reach Level 2', condition: () => getLevelInfo().level >= 2 },
    { id: 'level_3', name: 'Blooming', icon: '🌸', description: 'Reach Level 3', condition: () => getLevelInfo().level >= 3 },
    { id: 'level_4', name: 'Flourishing', icon: '🌺', description: 'Reach Level 4', condition: () => getLevelInfo().level >= 4 },
    { id: 'level_5', name: 'Radiant Soul', icon: '✨', description: 'Reach Level 5', condition: () => getLevelInfo().level >= 5 },
    
    // Habit Achievements
    { id: 'all_habits', name: 'Habit Hero', icon: '💪', description: 'Complete all 8 habits in one day', condition: () => {
      const logs = getLogs();
      return logs.some(log => log.habits?.length >= 8);
    }},
    { id: 'habit_streak_3', name: 'Habit Streak', icon: '⚡', description: 'Complete 5+ habits for 3 days straight', condition: () => {
      const logs = getLogs().slice(0, 3);
      return logs.length >= 3 && logs.every(log => log.habits?.length >= 5);
    }},
    { id: 'habit_master', name: 'Habit Master', icon: '👑', description: 'Complete 100 total habits', condition: () => {
      const logs = getLogs();
      const totalHabits = logs.reduce((sum, log) => sum + (log.habits?.length || 0), 0);
      return totalHabits >= 100;
    }},
    
    // Water Achievements
    { id: 'water_day', name: 'Hydration Hero', icon: '💧', description: 'Drink 8 glasses in one day', condition: () => {
      const logs = getLogs();
      return logs.some(log => log.water >= 8);
    }},
    { id: 'water_week', name: 'Water Warrior', icon: '🌊', description: 'Drink 8 glasses 7 days in a row', condition: () => {
      const logs = getLogs().slice(0, 7);
      return logs.length >= 7 && logs.every(log => log.water >= 8);
    }},
    
    // Journal Achievements
    { id: 'journal_writer', name: 'Storyteller', icon: '📝', description: 'Write 10 journal entries', condition: () => {
      const logs = getLogs();
      return logs.filter(log => log.note && log.note.length > 50).length >= 10;
    }},
    { id: 'journal_master', name: 'Master Storyteller', icon: '📖', description: 'Write 50 journal entries', condition: () => {
      const logs = getLogs();
      return logs.filter(log => log.note && log.note.length > 50).length >= 50;
    }},
    
    // AI Feature Achievements
    { id: 'ai_explorer', name: 'AI Explorer', icon: '🤖', description: 'Use all AI features', condition: () => {
      const chatHistory = getLS('bloom_chat_history', []);
      const favorites = getLS('bloom_fav_snacks', []);
      const logs = getLogs();
      const hasAITip = logs.some(log => log.aiTip);
      return chatHistory.length > 0 && favorites.length > 0 && hasAITip;
    }},
    { id: 'chat_master', name: 'Chat Master', icon: '💬', description: 'Have 20 conversations with AI Coach', condition: () => {
      const chatHistory = getLS('bloom_chat_history', []);
      return chatHistory.filter(msg => msg.role === 'user').length >= 20;
    }},
    { id: 'snack_lover', name: 'Snack Connoisseur', icon: '🍎', description: 'Save 10 favorite snacks', condition: () => {
      const favorites = getLS('bloom_fav_snacks', []);
      return favorites.length >= 10;
    }},
    
    // Consistency Achievements
    { id: 'consistent_10', name: 'Consistent', icon: '📊', description: 'Log 10 days total', condition: () => getLogs().length >= 10 },
    { id: 'consistent_20', name: 'Very Consistent', icon: '📈', description: 'Log 20 days total', condition: () => getLogs().length >= 20 },
    { id: 'consistent_50', name: 'Super Consistent', icon: '🎯', description: 'Log 50 days total', condition: () => getLogs().length >= 50 },
    { id: 'consistent_100', name: 'Legendary', icon: '🌟', description: 'Log 100 days total', condition: () => getLogs().length >= 100 },
    
    // Mood Achievements
    { id: 'mood_variety', name: 'Emotional Range', icon: '🎭', description: 'Log all 6 moods', condition: () => {
      const logs = getLogs();
      const moods = new Set(logs.map(log => log.mood));
      return moods.size >= 6;
    }},
    { id: 'happy_week', name: 'Happy Week', icon: '😊', description: 'Log happy mood for 7 days', condition: () => {
      const logs = getLogs().slice(0, 7);
      return logs.length >= 7 && logs.every(log => log.mood === 'happy');
    }},
    { id: 'energy_boost', name: 'Energy Master', icon: '⚡', description: 'Log energy level 9+ for 5 days', condition: () => {
      const logs = getLogs();
      return logs.filter(log => log.energy >= 9).length >= 5;
    }},
    
    // Sleep Achievements
    { id: 'sleep_tracker', name: 'Sleep Tracker', icon: '😴', description: 'Track sleep for 7 days', condition: () => {
      const logs = getLogs();
      return logs.filter(log => log.sleep && log.sleep.duration).length >= 7;
    }},
    { id: 'good_sleep', name: 'Sleep Master', icon: '🛌', description: 'Get 7-9 hours sleep for 5 days', condition: () => {
      const logs = getLogs();
      return logs.filter(log => {
        if (!log.sleep || !log.sleep.duration) return false;
        const hours = log.sleep.duration.hours + log.sleep.duration.minutes / 60;
        return hours >= 7 && hours <= 9;
      }).length >= 5;
    }},
    
    // Breathing & Wellness
    { id: 'breathing_master', name: 'Zen Master', icon: '🧘', description: 'Complete 10 breathing exercises', condition: () => {
      return getLS('bloom_breathing_count', 0) >= 10;
    }},
    
    // XP Achievements
    { id: 'xp_500', name: 'XP Collector', icon: '💎', description: 'Earn 500 total XP', condition: () => getLS('bloom_xp', 0) >= 500 },
    { id: 'xp_1000', name: 'XP Master', icon: '💰', description: 'Earn 1000 total XP', condition: () => getLS('bloom_xp', 0) >= 1000 },
    { id: 'xp_2000', name: 'XP Legend', icon: '👑', description: 'Earn 2000 total XP', condition: () => getLS('bloom_xp', 0) >= 2000 },
    
    // Special Achievements
    { id: 'early_bird', name: 'Early Bird', icon: '🌅', description: 'Log entry before 8 AM', condition: () => {
      // This would need timestamp tracking - placeholder for now
      return false;
    }},
    { id: 'night_owl', name: 'Night Owl', icon: '🦉', description: 'Log entry after 10 PM', condition: () => {
      // This would need timestamp tracking - placeholder for now
      return false;
    }},
    { id: 'perfect_week', name: 'Perfect Week', icon: '🌈', description: 'Complete all habits for 7 days straight', condition: () => {
      const logs = getLogs().slice(0, 7);
      return logs.length >= 7 && logs.every(log => log.habits?.length >= 8);
    }}
  ];

  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;

    const container = document.getElementById('achievements');
    if (!container) return;

    container.innerHTML = `
      <div class="card">
        <h2>Achievements 🏆</h2>
        <p class="achievements-subtitle">Unlock badges as you progress on your wellness journey</p>
        <div class="achievements-grid" id="achievementsGrid"></div>
      </div>
    `;

    renderAchievements();
  }

  function renderAchievements() {
    const grid = document.getElementById('achievementsGrid');
    if (!grid) return;

    const unlockedAchievements = getLS('bloom_achievements', []);
    
    grid.innerHTML = '';
    
    ACHIEVEMENTS.forEach(achievement => {
      const isUnlocked = unlockedAchievements.includes(achievement.id);
      const canUnlock = !isUnlocked && achievement.condition();

      const card = document.createElement('div');
      card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;
      
      card.innerHTML = `
        <div class="achievement-icon">${isUnlocked ? achievement.icon : '🔒'}</div>
        <div class="achievement-name">${achievement.name}</div>
        <div class="achievement-description">${achievement.description}</div>
        ${isUnlocked ? '<div class="achievement-badge">✓ Unlocked</div>' : ''}
      `;

      // Check if can be unlocked now
      if (canUnlock) {
        unlockAchievement(achievement.id);
        card.classList.add('unlocked');
        card.querySelector('.achievement-icon').textContent = achievement.icon;
        card.innerHTML += '<div class="achievement-badge">✓ Unlocked</div>';
      }

      grid.appendChild(card);
    });

    // Show stats
    const unlockedCount = unlockedAchievements.length;
    const totalCount = ACHIEVEMENTS.length;
    const percentage = Math.round((unlockedCount / totalCount) * 100);

    const statsDiv = document.createElement('div');
    statsDiv.className = 'achievements-stats';
    statsDiv.innerHTML = `
      <div class="achievement-progress">
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${percentage}%">${percentage}%</div>
        </div>
        <p>${unlockedCount} / ${totalCount} achievements unlocked</p>
      </div>
    `;
    
    grid.parentElement.insertBefore(statsDiv, grid);
  }

  function unlockAchievement(achievementId) {
    const unlockedAchievements = getLS('bloom_achievements', []);
    
    if (!unlockedAchievements.includes(achievementId)) {
      unlockedAchievements.push(achievementId);
      setLS('bloom_achievements', unlockedAchievements);
      
      const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
      if (achievement) {
        showAchievementNotification(achievement);
        
        // Dispatch event for garden module
        document.dispatchEvent(new CustomEvent('bloom:achievement', { 
          detail: { achievementId, achievement } 
        }));
        
        // Add to notification center
        if (typeof NotificationCenter !== 'undefined') {
          NotificationCenter.addNotification({
            title: `Achievement Unlocked! ${achievement.icon}`,
            body: `${achievement.name} - ${achievement.description}`,
            type: 'achievement',
            showToast: false
          });
        }
      }
    }
  }

  function showAchievementNotification(achievement) {
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
      <div class="achievement-notification-content">
        <div class="achievement-notification-icon">${achievement.icon}</div>
        <div class="achievement-notification-text">
          <div class="achievement-notification-title">Achievement Unlocked!</div>
          <div class="achievement-notification-name">${achievement.name}</div>
        </div>
      </div>
    `;

    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 500);
    }, 4000);

    showConfetti();
  }

  function checkAchievements() {
    ACHIEVEMENTS.forEach(achievement => {
      if (achievement.condition()) {
        unlockAchievement(achievement.id);
      }
    });
  }

  function refresh() {
    renderAchievements();
  }

  return { init, refresh, checkAchievements, unlockAchievement };
})();
