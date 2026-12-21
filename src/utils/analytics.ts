import { ReadingAnalytics, ReadingLog } from '../types';

const STORAGE_KEY = 'alnoor_reading_analytics';

export function getTodayKey(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadReadingAnalytics(): ReadingAnalytics {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // Fallback
    }
  }

  return {
    currentStreak: 1,
    longestStreak: 1,
    totalReadingMinutes: 15,
    totalPagesRead: 1,
    lastActiveDate: getTodayKey(),
    dailyLogs: {
      [getTodayKey()]: {
        date: getTodayKey(),
        pagesCount: 1,
        minutesSpent: 15,
      },
    },
  };
}

export function saveReadingAnalytics(data: ReadingAnalytics): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Log a page read or reading session
export function recordReadingProgress(pagesIncrement: number = 1, minutesIncrement: number = 2): ReadingAnalytics {
  const analytics = loadReadingAnalytics();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (!analytics.dailyLogs[today]) {
    analytics.dailyLogs[today] = {
      date: today,
      pagesCount: 0,
      minutesSpent: 0,
    };
  }

  analytics.dailyLogs[today].pagesCount += pagesIncrement;
  analytics.dailyLogs[today].minutesSpent += minutesIncrement;
  analytics.totalPagesRead += pagesIncrement;
  analytics.totalReadingMinutes += minutesIncrement;

  // Streak logic
  if (analytics.lastActiveDate !== today) {
    if (analytics.lastActiveDate === yesterday) {
      analytics.currentStreak += 1;
    } else {
      analytics.currentStreak = 1;
    }
    analytics.lastActiveDate = today;
  }

  if (analytics.currentStreak > analytics.longestStreak) {
    analytics.longestStreak = analytics.currentStreak;
  }

  saveReadingAnalytics(analytics);
  return analytics;
}

// Get the last 7 days logs for chart display
export function getLast7DaysLogs(analytics: ReadingAnalytics): { dayName: string; date: string; pages: number; minutes: number }[] {
  const result = [];
  const arabicDays = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const key = `${year}-${month}-${day}`;
    const dayName = arabicDays[d.getDay()];

    const log = analytics.dailyLogs[key] || { pagesCount: 0, minutesSpent: 0 };
    result.push({
      dayName,
      date: key,
      pages: log.pagesCount,
      minutes: log.minutesSpent,
    });
  }

  return result;
}
