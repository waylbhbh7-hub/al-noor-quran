import { Surah } from '../types';

const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const ARABIC_TATWEEL_REGEX = /\u0640/g;

/**
 * Converts Eastern Arabic-Indic digits (٠-٩) to ASCII Western digits (0-9).
 */
export function normalizeDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

/**
 * Normalizes Arabic text for forgiving, diacritic-insensitive search:
 * - Removes tashkeel/diacritics and tatweel
 * - Unifies alif variants (أ/إ/آ/ٱ -> ا)
 * - Unifies ta marbuta (ة -> ه) and alif maqsura/ya hamza (ى/ئ -> ي) and waw hamza (ؤ -> و)
 * - Converts Arabic digits to Western digits
 */
export function normalizeArabicText(input: string): string {
  if (!input) return '';
  return normalizeDigits(input)
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(ARABIC_TATWEEL_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىئ]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Matches a Surah against a user query whether written with or without
 * tashkeel, with or without "سورة" / "ال", in English, or as Arabic/Western digits.
 */
export function matchesSurahSearch(surah: Surah, rawQuery: string): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return true;

  const q = normalizeArabicText(trimmed).replace(/^سوره\s+/, '');
  if (!q) return true;

  const surahNum = surah.number.toString();
  if (surahNum === q || surahNum.startsWith(q)) return true;

  const nameNorm = normalizeArabicText(surah.name);
  const nameWithoutAl = nameNorm.replace(/^ال/, '');
  const qWithoutAl = q.replace(/^ال/, '');

  if (
    nameNorm.includes(q) ||
    (qWithoutAl.length > 0 && nameWithoutAl.includes(qWithoutAl))
  ) {
    return true;
  }

  return surah.englishName.toLowerCase().includes(trimmed.toLowerCase());
}
