// Storage utilities with error handling

function getLS(key, defaultVal = null) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultVal;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultVal;
  }
}

function setLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
    return false;
  }
}

function getProfile() {
  return getLS('bloom_profile', {
    name: '',
    age: '',
    weight: '',
    height: '',
    gender: '',
    goals: [],
    allergies: '',
    diet: 'veg',
    activityLevel: 'moderate'
  });
}

function getLogs() {
  return getLS('bloom_logs', []);
}

function getStreak() {
  const logs = getLogs();
  if (logs.length === 0) return 0;
  
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const lastLogDate = new Date(sortedLogs[0].date);
  lastLogDate.setHours(0, 0, 0, 0);
  
  // Streak is broken if last log is not today or yesterday
  if (lastLogDate.getTime() !== today.getTime() && lastLogDate.getTime() !== yesterday.getTime()) {
    return 0;
  }
  
  let streak = 0;
  let currentDate = new Date(lastLogDate);
  
  for (const log of sortedLogs) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);
    
    if (logDate.getTime() === currentDate.getTime()) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
}

function updateStreak() {
  const streak = getStreak();
  const badge = document.getElementById('streakBadge');
  if (badge) {
    badge.textContent = `🔥 ${streak} days`;
  }
  return streak;
}

function getLevelInfo() {
  const totalXP = getLS('bloom_xp', 0);
  const level = Math.min(Math.floor(totalXP / 100) + 1, 5);
  const currentXP = totalXP % 100;
  const LEVEL_TITLES = ['Seedling', 'Sprout', 'Bloom', 'Flourish', 'Radiant'];
  const title = LEVEL_TITLES[level - 1];
  return { level, currentXP, totalXP, title };
}
