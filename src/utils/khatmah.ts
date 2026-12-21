import { KhatmahPlan } from '../types';

const KHATMAH_STORAGE_KEY = 'alnoor_khatmah_plan';
export const TOTAL_QURAN_PAGES = 604;

export function loadKhatmahPlan(): KhatmahPlan {
  const saved = localStorage.getItem(KHATMAH_STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as KhatmahPlan;
      return {
        ...parsed,
        readPages: Array.isArray(parsed.readPages) ? parsed.readPages : [],
        hasCompletedCurrentCycle: Boolean(parsed.hasCompletedCurrentCycle),
      };
    } catch {
      // Fallback
    }
  }

  // Default: 30-day Khatmah (604 / 30 ≈ 20.1 pages/day ≈ 4 pages after each prayer + 4 extra pages total)
  const totalDays = 30;
  return {
    id: 'default_khatmah',
    title: 'ختمة النور المباركة',
    totalDays,
    startDate: new Date().toISOString(),
    targetPagesPerDay: Math.round(TOTAL_QURAN_PAGES / totalDays),
    currentPage: 1,
    completedKhatmahs: 0,
    dailyGoalMet: false,
    readPages: [],
    hasCompletedCurrentCycle: false,
  };
}

export function saveKhatmahPlan(plan: KhatmahPlan): void {
  localStorage.setItem(KHATMAH_STORAGE_KEY, JSON.stringify(plan));
}

/**
 * Updates the current page in the Khatmah plan.
 * Never increments completedKhatmahs simply from jumping to page 604!
 * A cycle is only marked complete when the user has actually recorded all 604 unique pages
 * (or explicitly confirms completion via completeCurrentKhatmah()).
 */
export function updateKhatmahCurrentPage(
  page: number,
  options?: { markRead?: boolean }
): KhatmahPlan {
  const plan = loadKhatmahPlan();
  plan.currentPage = Math.max(1, Math.min(TOTAL_QURAN_PAGES, page));
  plan.lastReadDate = new Date().toISOString();

  if (options?.markRead) {
    const readSet = new Set<number>(Array.isArray(plan.readPages) ? plan.readPages : []);
    readSet.add(plan.currentPage);
    plan.readPages = Array.from(readSet);

    if (readSet.size >= TOTAL_QURAN_PAGES && !plan.hasCompletedCurrentCycle) {
      plan.completedKhatmahs += 1;
      plan.hasCompletedCurrentCycle = true;
    }
  }

  saveKhatmahPlan(plan);
  return plan;
}

/**
 * Explicitly marks the current Khatmah complete once the user confirms they finished reading it,
 * and starts a fresh cycle from page 1.
 */
export function completeCurrentKhatmah(): KhatmahPlan {
  const plan = loadKhatmahPlan();
  const updated: KhatmahPlan = {
    ...plan,
    startDate: new Date().toISOString(),
    currentPage: 1,
    completedKhatmahs: (plan.completedKhatmahs || 0) + 1,
    dailyGoalMet: false,
    readPages: [],
    hasCompletedCurrentCycle: false,
    lastReadDate: new Date().toISOString(),
  };
  saveKhatmahPlan(updated);
  return updated;
}

export interface KhatmahScheduleBreakdown {
  totalDays: number;
  exactPagesPerDay: number;
  roundedPagesPerDay: number;
  ceilPagesPerDay: number;
  exactPagesPerPrayer: number;
  basePagesPerPrayer: number;
  remainderPagesTotal: number;
  daysAtCeilPrayer: number;
  ceilPagesPerPrayer: number;
  summaryText: string;
}

/**
 * Mathematically accurate Khatmah schedule breakdown for any duration (days >= 1).
 * For example, for 30 days: 604 / (30 * 5) = 4.027 → 4 pages after each prayer (20/day = 600 pages)
 * plus 4 extra pages total completes 604 pages in exactly 30 days (whereas 5/prayer = 25/day = ~24-25 days).
 */
export function calculateKhatmahSchedule(totalDays: number): KhatmahScheduleBreakdown {
  const safeDays = Math.max(1, Math.round(totalDays));
  const exactPagesPerDay = TOTAL_QURAN_PAGES / safeDays;
  const roundedPagesPerDay = Math.max(1, Math.round(exactPagesPerDay));
  const ceilPagesPerDay = Math.ceil(exactPagesPerDay);
  const totalPrayers = safeDays * 5;
  const exactPagesPerPrayer = TOTAL_QURAN_PAGES / totalPrayers;
  const basePagesPerPrayer = Math.floor(exactPagesPerPrayer);
  const ceilPagesPerPrayer = Math.ceil(exactPagesPerPrayer);
  const remainderPagesTotal = TOTAL_QURAN_PAGES - basePagesPerPrayer * totalPrayers;
  const daysAtCeilPrayer = Math.ceil(TOTAL_QURAN_PAGES / (ceilPagesPerPrayer * 5));

  let summaryText: string;
  if (basePagesPerPrayer === 0) {
    summaryText = `لختم القرآن في ${safeDays} يوماً، اقرأ نحو ${ceilPagesPerDay} صفحة يومياً (أي ما يعادل ${exactPagesPerPrayer.toFixed(1)} صفحة تقريباً بعد كل صلاة).`;
  } else if (remainderPagesTotal === 0) {
    summaryText = `إذا قرأت ${basePagesPerPrayer} صفحات بعد كل صلاة من الصلوات الخمس (${basePagesPerPrayer * 5} صفحة يومياً)، ستختم القرآن الكريم في ${safeDays} يوماً بالضبط بإذن الله.`;
  } else if (daysAtCeilPrayer === safeDays) {
    summaryText = `إذا قرأت ${ceilPagesPerPrayer} صفحات بعد كل صلاة (${ceilPagesPerPrayer * 5} صفحة يومياً)، ستختم القرآن الكريم كاملاً في ${safeDays} يوماً بإذن الله.`;
  } else {
    summaryText = `لختم القرآن في ${safeDays} يوماً بالضبط: اقرأ ${basePagesPerPrayer} صفحات بعد كل صلاة (${basePagesPerPrayer * 5} صفحة يومياً) مع ${remainderPagesTotal} صفحات إضافية فقط موزعة خلال المدة. أما قراءة ${ceilPagesPerPrayer} صفحات بعد كل صلاة (${ceilPagesPerPrayer * 5} صفحة يومياً) فتنهي الختمة في ${daysAtCeilPrayer} يوماً فقط.`;
  }

  return {
    totalDays: safeDays,
    exactPagesPerDay,
    roundedPagesPerDay,
    ceilPagesPerDay,
    exactPagesPerPrayer,
    basePagesPerPrayer,
    remainderPagesTotal,
    daysAtCeilPrayer,
    ceilPagesPerPrayer,
    summaryText,
  };
}

export function calculateKhatmahStats(plan: KhatmahPlan) {
  const schedule = calculateKhatmahSchedule(plan.totalDays);
  const progressPercent = Math.min(100, Math.round((plan.currentPage / TOTAL_QURAN_PAGES) * 100));
  const readPagesCount = Array.isArray(plan.readPages) ? plan.readPages.length : 0;
  const pagesRemaining = Math.max(0, TOTAL_QURAN_PAGES - plan.currentPage);
  const targetPerDay = schedule.roundedPagesPerDay;
  const pagesPerPrayer = schedule.basePagesPerPrayer > 0 ? schedule.basePagesPerPrayer : schedule.ceilPagesPerPrayer;

  const start = new Date(plan.startDate);
  const elapsedDays = Math.max(1, Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
  const remainingDays = Math.max(0, plan.totalDays - elapsedDays);

  const expectedPage = Math.min(TOTAL_QURAN_PAGES, Math.round(elapsedDays * schedule.exactPagesPerDay));
  const isAhead = plan.currentPage >= expectedPage;
  const difference = Math.abs(plan.currentPage - expectedPage);

  return {
    progressPercent,
    readPagesCount,
    pagesRemaining,
    targetPerDay,
    pagesPerPrayer,
    elapsedDays,
    remainingDays,
    isAhead,
    difference,
    schedule,
  };
}
