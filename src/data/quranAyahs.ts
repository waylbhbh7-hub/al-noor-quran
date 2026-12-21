export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  surahNumber: number;
  surahName: string;
  juz: number;
  page: number;
}

// Convert number to Eastern Arabic numerals: 1 -> ١, 25 -> ٢٥
export function toArabicNumerals(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num
    .toString()
    .split('')
    .map(digit => arabicDigits[parseInt(digit, 10)] || digit)
    .join('');
}

// Pre-bundled offline starter pages
export const OFFLINE_PAGES: Record<number, { surahNumber: number; surahName: string; juz: number; ayahs: { numberInSurah: number; text: string }[] }> = {
  // Page 1: Al-Faatiha
  1: {
    surahNumber: 1,
    surahName: "الفَاتِحَة",
    juz: 1,
    ayahs: [
      { numberInSurah: 1, text: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" },
      { numberInSurah: 2, text: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ" },
      { numberInSurah: 3, text: "ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" },
      { numberInSurah: 4, text: "مَٰلِكِ يَوْمِ ٱلدِّينِ" },
      { numberInSurah: 5, text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ" },
      { numberInSurah: 6, text: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ" },
      { numberInSurah: 7, text: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ" }
    ]
  },
  // Page 2: Al-Baqarah start
  2: {
    surahNumber: 2,
    surahName: "البَقَرَة",
    juz: 1,
    ayahs: [
      { numberInSurah: 1, text: "الٓمٓ" },
      { numberInSurah: 2, text: "ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًۭى لِّلْمُتَّقِينَ" },
      { numberInSurah: 3, text: "ٱلَّذِينَ يُؤْمِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقْنَٰهُمْ يُنفِقُونَ" },
      { numberInSurah: 4, text: "وَٱلَّذِينَ يُؤْمِنُونَ بِمَآ أُنزِلَ إِلَيْكَ وَمَآ أُنزِلَ مِن قَبْلِكَ وَبِٱلْـَٔاخِرَةِ هُمْ يُوقِنُونَ" },
      { numberInSurah: 5, text: "أُو۟لَٰٓئِكَ عَلَىٰ هُدًۭى مِّن رَّبِّهِمْ ۖ وَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ" }
    ]
  },
  // Page 604: Al-Ikhlas, Al-Falaq, An-Naas
  604: {
    surahNumber: 112,
    surahName: "الإِخْلَاص",
    juz: 30,
    ayahs: [
      { numberInSurah: 1, text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ" },
      { numberInSurah: 2, text: "ٱللَّهُ ٱلصَّمَدُ" },
      { numberInSurah: 3, text: "لَمْ يَلِدْ وَلَمْ يُولَدْ" },
      { numberInSurah: 4, text: "وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ" }
    ]
  }
};

import { getPageAyahsCompletelyOffline } from '../utils/offlineQuranDB';

// Fetch ayahs of page from offline IndexedDB / local bundle (100% offline)
export async function fetchPageAyahs(pageNumber: number): Promise<Ayah[]> {
  return getPageAyahsCompletelyOffline(pageNumber);
}

export interface TafseerAyah {
  surahNumber: number;
  surahName: string;
  numberInSurah: number;
  ayahText?: string;
  tafseerText: string;
}

const TAFSEER_CACHE_PREFIX = 'alnoor_tafseer_muyassar_p_';
const memoryTafseerCache = new Map<number, TafseerAyah[]>();

/**
 * Fetches real per-verse Tafseer Al-Muyassar for the given Mushaf page (1..604).
 * Caches results in memory and localStorage so previously viewed pages work offline.
 */
export async function fetchPageTafseer(pageNumber: number): Promise<TafseerAyah[]> {
  if (memoryTafseerCache.has(pageNumber)) {
    return memoryTafseerCache.get(pageNumber)!;
  }

  const storageKey = `${TAFSEER_CACHE_PREFIX}${pageNumber}`;
  try {
    const cachedRaw = localStorage.getItem(storageKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as TafseerAyah[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryTafseerCache.set(pageNumber, parsed);
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fetch fresh
  }

  const res = await fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/ar.muyassar`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json?.status !== 'OK' || !Array.isArray(json?.data?.ayahs)) {
    throw new Error('Invalid tafseer response');
  }

  const items: TafseerAyah[] = json.data.ayahs.map((item: {
    surah?: { number?: number; name?: string };
    numberInSurah?: number;
    text?: string;
  }) => ({
    surahNumber: item.surah?.number ?? 1,
    surahName: item.surah?.name ?? '',
    numberInSurah: item.numberInSurah ?? 1,
    tafseerText: (item.text ?? '').trim(),
  }));

  memoryTafseerCache.set(pageNumber, items);
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Quota full — memory cache still works
  }

  return items;
}
