import { Reciter } from '../types';

export const RECITERS: Reciter[] = [
  {
    id: 'mishary',
    name: 'مشاري راشد العفاسي',
    style: 'مرتل ومتقن',
    serverUrl: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/',
  },
  {
    id: 'husary',
    name: 'محمود خليل الحصري',
    style: 'مرتل بالتحقيق وأحكام التجويد',
    serverUrl: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/',
  },
  {
    id: 'minshawi',
    name: 'محمد صديق المنشاوي',
    style: 'مرتل بالخشوع والتأثر',
    serverUrl: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/',
  },
  {
    id: 'abdulbasit',
    name: 'عبد الباسط عبد الصمد',
    style: 'مرتل بالنبرة الرخيمة',
    serverUrl: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/',
  },
  {
    id: 'ghamadi',
    name: 'سعد الغامدي',
    style: 'مرتل عذب',
    serverUrl: 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/',
  },
  {
    id: 'muaiqly',
    name: 'ماهر المعيقلي',
    style: 'تلاوة المسجد الحرام',
    serverUrl: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/',
  },
];

export function getSurahAudioUrl(reciterServerUrl: string, surahNumber: number): string {
  const padded = String(surahNumber).padStart(3, '0');
  return `${reciterServerUrl}${padded}.mp3`;
}
