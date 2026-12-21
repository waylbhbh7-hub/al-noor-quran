import { DailyReflection } from '../types';

export const DAILY_REFLECTIONS: DailyReflection[] = [
  {
    id: 'ref1',
    ayahText: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    surahName: 'الرعد',
    ayahNumber: 28,
    reflection: 'كلما اضطربت نفسك وزاحمتك هموم الحياة، تذكّر أن سكون الروح وركونها الحقيقي لا يكون إلا في كنف ذكر الله ومناجاته.',
    theme: 'سكينة وطمأنينة'
  },
  {
    id: 'ref2',
    ayahText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا · إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    surahName: 'الشرح',
    ayahNumber: 5,
    reflection: 'تكرار الوعد الإلهي باليسر مؤانسة لكل قلب متعب؛ فمع كل ضيق باب فرج متزامن لا ينفصل عنه.',
    theme: 'أمل وتيسير'
  },
  {
    id: 'ref3',
    ayahText: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
    surahName: 'غافر',
    ayahNumber: 60,
    reflection: 'لم يعلق الإجابة على شروط معقدة، بل قال: «ادعوني»؛ فافتح قلبك لخالقك في سجودك وخلوتك بيقين تام.',
    theme: 'استجابة الدعاء'
  },
  {
    id: 'ref4',
    ayahText: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    surahName: 'الطلاق',
    ayahNumber: 3,
    reflection: 'كفاية الله لعبده فوق كل تدبير بشري؛ حين تفوض أمرك لربك يرزقك من حيث لا تحتسب ويهيئ لك أسباب السلامة.',
    theme: 'توكل ويقين'
  },
  {
    id: 'ref5',
    ayahText: 'وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا',
    surahName: 'الطور',
    ayahNumber: 48,
    reflection: 'ما أعظم هذا الأنس الإلهي: «فإنك بأعيننا»! لست متروكاً ولا منسياً، بل أنت في عين رعاية الله وحفظه.',
    theme: 'معية ورعاية'
  },
  {
    id: 'ref6',
    ayahText: 'إِنَّ رَحْمَتَ اللَّهِ قَرِيبٌ مِّنَ الْمُحْسِنِينَ',
    surahName: 'الأعراف',
    ayahNumber: 56,
    reflection: 'أحسن في قولك وفعلك وتعاملك مع عباد الله، ترَ أثر الرحمة الإلهية يغمر تفاصيل يومك وبركة رزقك.',
    theme: 'رحمة وإحسان'
  },
  {
    id: 'ref7',
    ayahText: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ',
    surahName: 'الحديد',
    ayahNumber: 4,
    reflection: 'حيثما حللت وفي كل خطوة تخطوها، الله يسمع نجواك ويعلم حالك، فاستأنس بقربه ولا تحزن.',
    theme: 'قرب ومعية'
  }
];

export function getTodayReflection(): DailyReflection {
  // Use day of year to cycle through reflections
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const index = dayOfYear % DAILY_REFLECTIONS.length;
  return DAILY_REFLECTIONS[index];
}
