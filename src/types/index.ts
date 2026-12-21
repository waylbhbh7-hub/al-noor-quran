export type AppTab = 'quran' | 'azkar' | 'tasbeeh' | 'prayer' | 'qibla' | 'settings';

export type AppLanguage = 'ar' | 'en' | 'fr' | 'ur';

export type ThemeMode = 'parchment' | 'dark' | 'white' | 'glass';
export type QuranFont = 'amiri-quran' | 'noto-naskh' | 'tajawal';

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: 'مكية' | 'مدنية';
  startPage: number;
  endPage: number;
  juz: number;
}

export type BookmarkCategory = 'wird' | 'tadabbur' | 'hifz' | 'general';

export interface Bookmark {
  id: string;
  page: number;
  surahName: string;
  category: BookmarkCategory;
  note?: string;
  timestamp: number;
}

export interface Reciter {
  id: string;
  name: string;
  style: string;
  serverUrl: string;
}

export interface Dhikr {
  id: string;
  category: 'morning' | 'evening' | 'after_prayer' | 'sleep' | 'duaa';
  text: string;
  count: number;
  virtue?: string;
  reference?: string;
}

export interface PrayerTime {
  id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  name: string;
  timeStr: string;
  timestamp: number;
  isNext?: boolean;
}

export interface CityLocation {
  name: string;
  country: string;
  governorate?: string;
  latitude: number;
  longitude: number;
  timezone: number;
}

export interface KhatmahPlan {
  id: string;
  title: string;
  totalDays: number;
  startDate: string; // ISO string
  targetPagesPerDay: number;
  currentPage: number;
  lastReadDate?: string;
  completedKhatmahs: number;
  dailyGoalMet: boolean;
  readPages?: number[];
  hasCompletedCurrentCycle?: boolean;
}

export interface ReadingLog {
  date: string; // YYYY-MM-DD
  pagesCount: number;
  minutesSpent: number;
}

export interface ReadingAnalytics {
  currentStreak: number;
  longestStreak: number;
  totalReadingMinutes: number;
  totalPagesRead: number;
  lastActiveDate: string;
  dailyLogs: Record<string, ReadingLog>; // key: YYYY-MM-DD
}

export interface DailyReflection {
  id: string;
  ayahText: string;
  surahName: string;
  ayahNumber: number;
  reflection: string;
  theme: string;
}
