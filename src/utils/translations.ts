import { AppLanguage } from '../types';

export interface TranslationDictionary {
  // Core brand & navigation
  appName: string;
  appSubtitle: string;
  quran: string;
  azkar: string;
  tasbeeh: string;
  prayerTimes: string;
  qibla: string;
  settings: string;
  quranShort: string;
  azkarShort: string;
  tasbeehShort: string;
  prayerShort: string;
  qiblaShort: string;
  settingsShort: string;

  // Navbar / Footer / Global actions
  glassMenuBtn: string;
  downloadApk: string;
  offline: string;
  widget: string;
  installApp: string;
  installShort: string;
  installCardBtn: string;
  offlineBanner: string;
  footerTagline: string;
  offlineCenter: string;
  glassMode: string;
  developedBy: string;

  // Settings
  language: string;
  languageDesc: string;
  theme: string;
  themeDesc: string;
  parchment: string;
  dark: string;
  white: string;
  glass: string;
  glassMenus: string;
  glassMenusDesc: string;
  font: string;
  fontSize: string;
  reciter: string;
  reciterDesc: string;
  governorate: string;
  notifications: string;
  vibration: string;
  offlineMode: string;
  offlineDesc: string;
  teamCreditsTitle: string;
  teamCreditsSubtitle: string;
  teamName: string;
  supervision: string;
  managerName: string;
  facebookPage: string;
  facebookDesc: string;
  whatsappChat: string;
  whatsappDesc: string;
  storageManagement: string;
  clearCache: string;
  cacheCleared: string;
  resetCounters: string;
  version: string;
  copyright: string;
  settingsBadge: string;
  settingsHeroDesc: string;
  quickGlassMenu: string;
  certifiedTeam: string;
  copied: string;
  copy: string;
  close: string;
  cancel: string;
  save: string;
  retry: string;

  // Control Center
  controlCenterTitle: string;
  controlCenterSubtitle: string;
  themeSectionTitle: string;
  themeGlassShort: string;
  themeGlassSub: string;
  themeParchmentShort: string;
  themeParchmentSub: string;
  themeDarkShort: string;
  themeDarkSub: string;
  themeWhiteShort: string;
  themeWhiteSub: string;
  glassMenusAutoOn: string;
  quickNavTitle: string;
  quranFontSizeTitle: string;
  fontUthmani: string;
  fontNaskh: string;
  fontTajawal: string;
  widgetTile: string;
  apkTile: string;

  // Quran Viewer
  surahIndex: string;
  bookmarks: string;
  khatmahLabel: string;
  streakLabel: string;
  fontAndTheme: string;
  textView: string;
  imageView: string;
  tafseer: string;
  quoteCard: string;
  bookmarkSaved: string;
  saveBookmark: string;
  surahWord: string;
  juzWord: string;
  pageWord: string;
  prevPage: string;
  nextPage: string;
  jumpToPage: string;
  go: string;
  quickJump: string;
  startOfSurah: string;
  reciterLabel: string;
  hifzRepeat: string;
  downloadOffline: string;
  savingOffline: string;
  offlineSaved: string;
  saveToPhone: string;
  savingToPhone: string;
  downloadCenter: string;
  playSurah: string;
  stopAudio: string;
  searchSurahPlaceholder: string;
  juzIndexTitle: string;
  surahsListTitle: string;
  smartBookmarksTitle: string;
  addBookmarkHere: string;
  allFilter: string;
  noBookmarksInCat: string;
  backToMushaf: string;
  goToPage: string;
  ayahCopied: string;
  designCard: string;
  loadingPage: string;
  imageLoadError: string;
  showTextView: string;
  audioDownloadFailed: string;

  // Offline Manager Modal
  offlineModalTitle: string;
  offlineModalSubtitle: string;
  quranTextReadyTitle: string;
  quranTextReadyDesc: string;
  statusReady: string;
  statusSyncing: string;
  selectReciterDownload: string;
  storageUsedLabel: string;
  ofWord: string;
  surahsSavedOffline: string;
  quickBatchTitle: string;
  downloadingLabel: string;
  downloadTopSurahs: string;
  downloadJuzAmma: string;
  offlineNoNetNote: string;
  searchOfflinePlaceholder: string;
  readSurah: string;
  offlineBadge: string;
  offlineFooterNote: string;
  downloadApkAndroid: string;
  downloadErrorPrefix: string;
  refresh: string;

  // Azkar
  azkarMorning: string;
  azkarEvening: string;
  azkarAfterPrayer: string;
  azkarSleep: string;
  azkarDuaa: string;
  azkarCompletedOf: string;
  azkarReset: string;
  azkarRepeatReq: string;
  azkarVirtue: string;
  azkarDone: string;
  azkarRemaining: string;
  azkarTapCount: string;
  azkarFinished: string;

  // Tasbeeh
  tasbeehTitle: string;
  tasbeehCurrentDhikr: string;
  tasbeehTarget: string;
  tasbeehOpenTarget: string;
  tasbeehSoundOn: string;
  tasbeehSilent: string;
  tasbeehTapHere: string;
  tasbeehCycle: string;
  tasbeehResetCycle: string;
  tasbeehTotal: string;
  tasbeehResetBtn: string;
  tasbeehResetConfirm: string;

  // Prayer Times
  prayerCorresponding: string;
  prayerMyLocation: string;
  prayerHeroBadge: string;
  prayerLabel: string;
  prayerAdhanAt: string;
  prayerCurrentTime: string;
  prayerHours: string;
  prayerMinutes: string;
  prayerSeconds: string;
  prayerNextBadge: string;
  prayerAdhanTitle: string;
  prayerPlayAdhan: string;
  prayerStopAdhan: string;
  prayerAuthorityNote: string;
  prayerOfflineNote: string;
  prayerEgyptGroup: string;
  prayerOtherGroup: string;
  prayerGpsError: string;

  // Qibla
  qiblaTitle: string;
  qiblaNorth: string;
  qiblaSouth: string;
  qiblaEast: string;
  qiblaWest: string;
  qiblaKaaba: string;
  qiblaAligned: string;
  qiblaTurnHint: string;
  qiblaEnableCompass: string;
  qiblaBearingLabel: string;
  qiblaDistanceLabel: string;
  qiblaKm: string;
  qiblaTip: string;

  // Home Widgets Banner
  widgetBannerTitle: string;
  widgetReminderBtn: string;
  widgetShow: string;
  widgetHide: string;
  widgetDailyAyah: string;
  widgetReciteSurah: string;
  widgetNextPrayer: string;
  widgetRemaining: string;
  widgetScheduleLink: string;
  widgetStreakTitle: string;
  widgetMorningTime: string;
  widgetEveningTime: string;
  widgetReadAzkar: string;
  widgetContinueKhatmah: string;
  widgetDaysStreak: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDictionary> = {
  ar: {
    appName: 'منصة النور',
    appSubtitle: 'المصحف الشريف والأذكار والمواقيت',
    quran: 'المصحف الشريف',
    azkar: 'أذكار المسلم',
    tasbeeh: 'السبحة الإلكترونية',
    prayerTimes: 'مواقيت الصلاة',
    qibla: 'اتجاه القبلة',
    settings: 'الإعدادات',
    quranShort: 'المصحف',
    azkarShort: 'الأذكار',
    tasbeehShort: 'السبحة',
    prayerShort: 'المواقيت',
    qiblaShort: 'القبلة',
    settingsShort: 'الإعدادات',

    glassMenuBtn: 'القائمة الزجاجية',
    downloadApk: 'تحميل APK',
    offline: 'أوفلاين',
    widget: 'ودجيت',
    installApp: 'تثبيت التطبيق',
    installShort: 'تثبيت',
    installCardBtn: 'تثبيت التطبيق الآن على الجهاز (بدون إنترنت)',
    offlineBanner: 'أنت الآن في وضع عدم الاتصال بالإنترنت - يتم عرض البيانات والمواقيت والمصحف المخزن محلياً.',
    footerTagline: 'صدقة جارية وخير مستمر',
    offlineCenter: 'مركز الأوفلاين',
    glassMode: 'الوضع الزجاجي',
    developedBy: 'تطوير: Web Development Team (م/ إسلام وائل)',

    language: 'لغة التطبيق',
    languageDesc: 'اختر لغة واجهة التطبيق المفضلة لديك',
    theme: 'مظهر القراءة والخلفية',
    themeDesc: 'اختر المظهر المريح لعينيك أثناء التلاوة',
    parchment: 'مخطوطة تقليدية دافئة',
    dark: 'الوضع الليلي الفاخر',
    white: 'الوضع النهاري الصافي',
    glass: 'الوضع الزجاجي (جلاسكي آيفون)',
    glassMenus: 'قوائم زجاجية شفافة (نمط آيفون)',
    glassMenusDesc: 'تفعيل الشفافية الزجاجية الفاخرة للقوائم والأشرطة في جميع المظاهر',
    font: 'نوع خط المصحف',
    fontSize: 'حجم الخط والتكبير',
    reciter: 'القارئ المفضل',
    reciterDesc: 'تحديد صوت التلاوة الافتراضي لجميع السور',
    governorate: 'المحافظة الافتراضية للمواقيت (مصر)',
    notifications: 'التنبيهات والأذكار الذكية',
    vibration: 'الاهتزاز اللمسي أثناء التسبيح',
    offlineMode: 'العمل بدون إنترنت (PWA)',
    offlineDesc: 'التطبيق يعمل بكفاءة تامة بدون اتصال بالإنترنت',
    teamCreditsTitle: 'فريق تطوير وبرمجة التطبيق',
    teamCreditsSubtitle: 'حقوق الملكية الفكرية والتطوير البرمجي',
    teamName: 'Web Development Team',
    supervision: 'إشراف وإدارة المهندس إسلام وائل',
    managerName: 'م/ إسلام وائل',
    facebookPage: 'صفحة الفيس بوك: Web Development Team',
    facebookDesc: 'تابع أحدث مشاريعنا وأعمال فريق تطوير الويب على فيسبوك',
    whatsappChat: 'محادثة واتساب مباشرة مع مدير الفريق',
    whatsappDesc: 'تواصل مباشرة عبر واتساب مع المهندس إسلام وائل للاستفسارات والدعم',
    storageManagement: 'إدارة الذاكرة والبيانات المحفوظة',
    clearCache: 'مسح الذاكرة المؤقتة وإعادة التحميل',
    cacheCleared: 'تم مسح الذاكرة المؤقتة بنجاح',
    resetCounters: 'إعادة تصفير عدادات الأذكار والسبحة',
    version: 'الإصدار 2.5.0 (PWA Offline-First)',
    copyright: 'جميع حقوق التطوير والبرمجة محفوظة لفريق تطوير الويب (Web Development Team) بإشراف وإدارة المهندس إسلام وائل.',
    settingsBadge: 'إعدادات التطبيق والحقوق',
    settingsHeroDesc: 'تخصيص كامل للوضع الزجاجي (جلاسكي آيفون)، القوائم الشفافة، اللغات، الخطوط، والأصوات.',
    quickGlassMenu: 'القائمة الزجاجية السريعة',
    certifiedTeam: 'فريق معتمد',
    copied: 'تم النسخ',
    copy: 'نسخ',
    close: 'إغلاق',
    cancel: 'إلغاء',
    save: 'حفظ',
    retry: 'إعادة المحاولة',

    controlCenterTitle: 'مركز التحكم الزجاجي',
    controlCenterSubtitle: 'قوائم شفافة بنمط آيفون وتبديل فوري للمظهر واللغة',
    themeSectionTitle: 'ثيم ومظهر التطبيق بالكامل',
    themeGlassShort: 'جلاسكي زجاجي',
    themeGlassSub: 'زجاج آيفون الشفاف',
    themeParchmentShort: 'مخطوطة ورقية',
    themeParchmentSub: 'كلاسيكي دافئ',
    themeDarkShort: 'ليلي فاخر',
    themeDarkSub: 'مريح للعين ليلاً',
    themeWhiteShort: 'نهاري صافي',
    themeWhiteSub: 'وضوح عالي ناصع',
    glassMenusAutoOn: 'مفعّلة تلقائياً في الثيم الزجاجي',
    quickNavTitle: 'التنقل السريع بين الأقسام',
    quranFontSizeTitle: 'خط المصحف وحجم الآيات',
    fontUthmani: 'عثماني',
    fontNaskh: 'نسخ',
    fontTajawal: 'تجوال',
    widgetTile: 'ودجيت الشاشة',
    apkTile: 'تطبيق APK',

    surahIndex: 'فهرس السور',
    bookmarks: 'الفواصل',
    khatmahLabel: 'الختمة:',
    streakLabel: 'الاستمرارية:',
    fontAndTheme: 'الخط والمظهر',
    textView: 'نص الآيات',
    imageView: 'المصحف المصور',
    tafseer: 'التفسير',
    quoteCard: 'بطاقة آية',
    bookmarkSaved: 'فاصل محفوظ',
    saveBookmark: 'حفظ فاصل',
    surahWord: 'سورة',
    juzWord: 'الجزء',
    pageWord: 'صفحة',
    prevPage: 'السابقة',
    nextPage: 'التالية',
    jumpToPage: 'انتقال إلى صفحة:',
    go: 'انتقال',
    quickJump: 'قفز سريع:',
    startOfSurah: 'أول السورة',
    reciterLabel: 'القارئ:',
    hifzRepeat: 'مُكرر الحفظ',
    downloadOffline: 'تحميل أوفلاين',
    savingOffline: 'جاري الحفظ',
    offlineSaved: 'أوفلاين ✓',
    saveToPhone: 'تنزيل للهاتف',
    savingToPhone: 'جاري التنزيل',
    downloadCenter: 'مركز التنزيل',
    playSurah: 'تلاوة سورة',
    stopAudio: 'إيقاف',
    searchSurahPlaceholder: 'ابحث باسم السورة، رقمها، أو الآيات...',
    juzIndexTitle: 'فهرس الأجزاء الثلاثين',
    surahsListTitle: 'سور القرآن الكريم (١١٤ سورة)',
    smartBookmarksTitle: 'العلامات والفواصل الذكية الملونة',
    addBookmarkHere: '+ إضافة فاصل للصفحة الحالية',
    allFilter: 'الكل',
    noBookmarksInCat: 'لا توجد فواصل في هذا التصنيف',
    backToMushaf: 'العودة للمصحف',
    goToPage: 'انتقال للصفحة',
    ayahCopied: 'تم نسخ الآية',
    designCard: 'تصميم بطاقة',
    loadingPage: 'جاري إحضار كلمات السورة وترقيم الآيات...',
    imageLoadError: 'تعذّر تحميل صورة الصفحة حالياً — تأكد من الاتصال بالإنترنت أو حاول مجدداً',
    showTextView: 'عرض نص الآيات',
    audioDownloadFailed: 'تعذّر تحميل التلاوة — تحقق من الاتصال وحاول مجدداً.',

    offlineModalTitle: 'مركز التحميل والتشغيل بدون إنترنت',
    offlineModalSubtitle: 'حفظ المصحف الشريف والتلاوات في ذاكرة جهازك للعمل الدائم بدون أي اتصال بالإنترنت',
    quranTextReadyTitle: 'نصوص المصحف الشريف كاملة (604 صفحة) محفوظة أوفلاين',
    quranTextReadyDesc: 'جميع سور وآيات المصحف مع الترقيم العثماني والتفسير تعمل مباشرة من ملفات التطبيق (IndexedDB) بدون الحاجة لأي اتصال بالإنترنت.',
    statusReady: 'جاهزة دائمًا',
    statusSyncing: 'جاري المزامنة',
    selectReciterDownload: 'القارئ المختار للتحميل الصوتي:',
    storageUsedLabel: 'المساحة المستهلكة في الجهاز:',
    ofWord: 'من',
    surahsSavedOffline: 'سورة محفوظة أوفلاين',
    quickBatchTitle: 'تحميل سريع بالدفعة للاستماع بدون نت:',
    downloadingLabel: 'جاري التحميل:',
    downloadTopSurahs: 'تحميل السور الفاضلة (الكهف، يس، الملك...)',
    downloadJuzAmma: 'تحميل جزء عم كاملاً (37 سورة)',
    offlineNoNetNote: 'أنت غير متصل بالإنترنت حاليًا. التلاوات المحفوظة مسبقًا تعمل بكفاءة. للتحميل الجديد يرجى الاتصال بالإنترنت مؤقتًا.',
    searchOfflinePlaceholder: 'ابحث عن سورة لتحميلها أو الاستماع لها بدون نت...',
    readSurah: 'قراءة السورة',
    offlineBadge: 'أوفلاين',
    offlineFooterNote: 'يعمل كتطبيق كامل ومستقل أوفلاين',
    downloadApkAndroid: 'تحميل ملف APK للأندرويد',
    downloadErrorPrefix: 'تعذّر إكمال التحميل:',
    refresh: 'تحديث البيانات',

    azkarMorning: 'أذكار الصباح',
    azkarEvening: 'أذكار المساء',
    azkarAfterPrayer: 'أذكار بعد الصلاة',
    azkarSleep: 'أذكار النوم',
    azkarDuaa: 'أدعية مأثورة',
    azkarCompletedOf: 'تم إتمام',
    azkarReset: 'إعادة الورد',
    azkarRepeatReq: 'التكرار المطلوب:',
    azkarVirtue: 'الفضل:',
    azkarDone: 'تم بحمد الله',
    azkarRemaining: 'متبقي:',
    azkarTapCount: 'اضغط للتسبيح',
    azkarFinished: 'اكتمل الذكر',

    tasbeehTitle: 'المسبحة الإلكترونية المباركة',
    tasbeehCurrentDhikr: 'الذكر الحالي',
    tasbeehTarget: 'الهدف:',
    tasbeehOpenTarget: 'مفتوح',
    tasbeehSoundOn: 'صوت مفعل',
    tasbeehSilent: 'صامت',
    tasbeehTapHere: 'اضغط للتسبيح',
    tasbeehCycle: 'الدورة:',
    tasbeehResetCycle: 'تصفير الدورة',
    tasbeehTotal: 'إجمالي التسبيح',
    tasbeehResetBtn: 'تصفير',
    tasbeehResetConfirm: 'هل تريد تصفير العداد الإجمالي لجميع التسبيحات؟',

    prayerCorresponding: 'الموافق:',
    prayerMyLocation: 'موقعي الحالي',
    prayerHeroBadge: 'ساعة مصر والصلاة القادمة',
    prayerLabel: 'صلاة',
    prayerAdhanAt: 'موعد الأذان في تمام',
    prayerCurrentTime: 'الساعة الحالية:',
    prayerHours: 'ساعة',
    prayerMinutes: 'دقيقة',
    prayerSeconds: 'ثانية',
    prayerNextBadge: 'القادمة',
    prayerAdhanTitle: 'الاستماع إلى صوت الأذان',
    prayerPlayAdhan: 'تشغيل الأذان',
    prayerStopAdhan: 'إيقاف',
    prayerAuthorityNote: 'حساب دقيق فلكياً متطابق مع معايير الهيئة المصرية العامة للمساحة (الفجر 19.5° والعشاء 17.5°).',
    prayerOfflineNote: 'يعمل التطبيق بدقة كاملة أوفلاين دون الحاجة للاتصال بالإنترنت عند تثبيته على الموبايل أو الويب.',
    prayerEgyptGroup: 'محافظات جمهورية مصر العربية (دقيقة)',
    prayerOtherGroup: 'عواصم ومدن إسلامية أخرى',
    prayerGpsError: 'تعذر تحديد موقعك بدقة، يرجى اختيار محافظتك من القائمة',

    qiblaTitle: 'بوصلة اتجاه القبلة الشريفة',
    qiblaNorth: 'N (شمال)',
    qiblaSouth: 'S (جنوب)',
    qiblaEast: 'E (شرق)',
    qiblaWest: 'W (غرب)',
    qiblaKaaba: 'الكعبة',
    qiblaAligned: 'أنت الآن تواجه القبلة المشرفة بدقة',
    qiblaTurnHint: 'وجّه هاتفك حتى يتطابق المؤشر مع الكعبة',
    qiblaEnableCompass: 'تفعيل مستشعر البوصلة بالهاتف',
    qiblaBearingLabel: 'زاوية القبلة من الشمال',
    qiblaDistanceLabel: 'المسافة إلى مكة المكرمة',
    qiblaKm: 'كم',
    qiblaTip: 'ضع الهاتف على سطح مستوٍ وأبعده عن المعادن والأجهزة الإلكترونية للحصول على أدق قراءة للقبلة.',

    widgetBannerTitle: 'ودجيت اليوم والتدبر:',
    widgetReminderBtn: 'تذكير تدبري',
    widgetShow: 'عرض الودجيت',
    widgetHide: 'إخفاء',
    widgetDailyAyah: 'آية اليوم وتدبرها',
    widgetReciteSurah: 'تلاوة السورة',
    widgetNextPrayer: 'الصلاة القادمة',
    widgetRemaining: 'متبقي',
    widgetScheduleLink: 'جدول المواقيت',
    widgetStreakTitle: 'سلسلة الأيام وورد اليوم',
    widgetMorningTime: 'حان وقت أذكار الصباح',
    widgetEveningTime: 'حان وقت أذكار المساء',
    widgetReadAzkar: 'قراءة الأذكار',
    widgetContinueKhatmah: 'متابعة الختمة',
    widgetDaysStreak: 'يوم استمرار',
  },
  en: {
    appName: 'Al-Noor Platform',
    appSubtitle: 'Holy Quran, Adhkar & Prayer Times',
    quran: 'Holy Quran',
    azkar: 'Muslim Adhkar',
    tasbeeh: 'Digital Tasbeeh',
    prayerTimes: 'Prayer Times',
    qibla: 'Qibla Direction',
    settings: 'Settings',
    quranShort: 'Quran',
    azkarShort: 'Adhkar',
    tasbeehShort: 'Tasbeeh',
    prayerShort: 'Prayers',
    qiblaShort: 'Qibla',
    settingsShort: 'Settings',

    glassMenuBtn: 'Glass Menu',
    downloadApk: 'Download APK',
    offline: 'Offline',
    widget: 'Widget',
    installApp: 'Install App',
    installShort: 'Install',
    installCardBtn: 'Install App Now (Works Offline)',
    offlineBanner: 'You are currently offline — showing locally cached Quran pages and prayer times.',
    footerTagline: 'Ongoing Charity & Goodness',
    offlineCenter: 'Offline Center',
    glassMode: 'Glass Mode',
    developedBy: 'Built by: Web Development Team (Eng. Islam Wael)',

    language: 'App Language',
    languageDesc: 'Choose your preferred display language',
    theme: 'Reading Theme & Contrast',
    themeDesc: 'Choose the most comfortable view for your eyes',
    parchment: 'Warm Parchment Manuscript',
    dark: 'Luxury Dark Mode',
    white: 'Clear Light Mode',
    glass: 'Liquid Glass (iOS Glass)',
    glassMenus: 'Translucent Glass Menus (iPhone Style)',
    glassMenusDesc: 'Enable frosted iOS translucency on bars, docks, and menus',
    font: 'Quranic Calligraphy Font',
    fontSize: 'Font Size & Scaling',
    reciter: 'Preferred Reciter',
    reciterDesc: 'Default recitation voice across all surahs',
    governorate: 'Default Governorate for Prayer Times (Egypt)',
    notifications: 'Smart Daily Notifications & Adhkar',
    vibration: 'Haptic Vibration on Tasbeeh',
    offlineMode: 'Offline Ready (PWA)',
    offlineDesc: 'The app works completely offline on your device',
    teamCreditsTitle: 'Application Development Team',
    teamCreditsSubtitle: 'Intellectual Property & Software Engineering',
    teamName: 'Web Development Team',
    supervision: 'Supervised and Managed by Eng. Islam Wael',
    managerName: 'Eng. Islam Wael',
    facebookPage: 'Facebook Page: Web Development Team',
    facebookDesc: 'Follow our latest projects and updates on Facebook',
    whatsappChat: 'Direct WhatsApp with Team Manager',
    whatsappDesc: 'Connect directly on WhatsApp with Eng. Islam Wael',
    storageManagement: 'Storage & Cache Management',
    clearCache: 'Clear Cache & Refresh App',
    cacheCleared: 'Cache cleared successfully',
    resetCounters: 'Reset Dhikr and Tasbeeh counters',
    version: 'Version 2.5.0 (PWA Offline-First)',
    copyright: 'All development rights reserved for Web Development Team, supervised and managed by Eng. Islam Wael.',
    settingsBadge: 'App Settings & Credits',
    settingsHeroDesc: 'Full customization for Liquid Glass mode, translucent menus, languages, fonts, and audio.',
    quickGlassMenu: 'Quick Glass Menu',
    certifiedTeam: 'Verified Team',
    copied: 'Copied',
    copy: 'Copy',
    close: 'Close',
    cancel: 'Cancel',
    save: 'Save',
    retry: 'Retry',

    controlCenterTitle: 'Glass Control Center',
    controlCenterSubtitle: 'iPhone-style translucent menus with instant theme & language switching',
    themeSectionTitle: 'App Theme & Appearance',
    themeGlassShort: 'Liquid Glass',
    themeGlassSub: 'iPhone frosted glass',
    themeParchmentShort: 'Parchment',
    themeParchmentSub: 'Warm classic paper',
    themeDarkShort: 'Dark Mode',
    themeDarkSub: 'Easy on eyes at night',
    themeWhiteShort: 'Light Mode',
    themeWhiteSub: 'Crisp bright clarity',
    glassMenusAutoOn: 'Enabled automatically in Glass theme',
    quickNavTitle: 'Quick Navigation',
    quranFontSizeTitle: 'Quran Font & Verse Size',
    fontUthmani: 'Uthmani',
    fontNaskh: 'Naskh',
    fontTajawal: 'Tajawal',
    widgetTile: 'Home Widget',
    apkTile: 'APK App',

    surahIndex: 'Surah Index',
    bookmarks: 'Bookmarks',
    khatmahLabel: 'Khatmah:',
    streakLabel: 'Streak:',
    fontAndTheme: 'Font & Theme',
    textView: 'Verse Text',
    imageView: 'Mushaf Image',
    tafseer: 'Tafseer',
    quoteCard: 'Verse Card',
    bookmarkSaved: 'Bookmarked',
    saveBookmark: 'Bookmark',
    surahWord: 'Surah',
    juzWord: 'Juz',
    pageWord: 'Page',
    prevPage: 'Previous',
    nextPage: 'Next',
    jumpToPage: 'Go to page:',
    go: 'Go',
    quickJump: 'Quick jump:',
    startOfSurah: 'Surah start',
    reciterLabel: 'Reciter:',
    hifzRepeat: 'Hifz Repeat',
    downloadOffline: 'Save Offline',
    savingOffline: 'Saving',
    offlineSaved: 'Offline ✓',
    saveToPhone: 'Download MP3',
    savingToPhone: 'Downloading',
    downloadCenter: 'Downloads',
    playSurah: 'Play Surah',
    stopAudio: 'Stop',
    searchSurahPlaceholder: 'Search by surah name or number...',
    juzIndexTitle: '30 Juz Index',
    surahsListTitle: 'Quran Surahs (114)',
    smartBookmarksTitle: 'Color-Coded Smart Bookmarks',
    addBookmarkHere: '+ Add Bookmark for Current Page',
    allFilter: 'All',
    noBookmarksInCat: 'No bookmarks in this category yet',
    backToMushaf: 'Back to Mushaf',
    goToPage: 'Open page',
    ayahCopied: 'Copied Ayah',
    designCard: 'Share Card',
    loadingPage: 'Loading verses and numbering...',
    imageLoadError: 'Could not load this Mushaf page image — check connection and retry.',
    showTextView: 'Show Verse Text',
    audioDownloadFailed: 'Audio download failed — check your connection and retry.',

    offlineModalTitle: 'Offline Audio & Quran Manager',
    offlineModalSubtitle: 'Save the Holy Quran text and recitations locally for uninterrupted offline use',
    quranTextReadyTitle: 'Complete Quran Text (604 Pages) Stored Offline',
    quranTextReadyDesc: 'All surahs and verses work directly from local IndexedDB storage with no internet connection required.',
    statusReady: 'Always Ready',
    statusSyncing: 'Syncing',
    selectReciterDownload: 'Reciter for offline downloads:',
    storageUsedLabel: 'Device storage used:',
    ofWord: 'of',
    surahsSavedOffline: 'surahs saved offline',
    quickBatchTitle: 'Quick batch downloads:',
    downloadingLabel: 'Downloading:',
    downloadTopSurahs: 'Download Essential Surahs (Kahf, Yasin, Mulk...)',
    downloadJuzAmma: 'Download Full Juz Amma (37 Surahs)',
    offlineNoNetNote: 'You are currently offline. Already saved recitations keep working; reconnect to download new ones.',
    searchOfflinePlaceholder: 'Search for a surah to download offline...',
    readSurah: 'Read',
    offlineBadge: 'Offline',
    offlineFooterNote: 'Works as a standalone offline app',
    downloadApkAndroid: 'Download Android APK',
    downloadErrorPrefix: 'Download failed:',
    refresh: 'Refresh',

    azkarMorning: 'Morning Adhkar',
    azkarEvening: 'Evening Adhkar',
    azkarAfterPrayer: 'After Prayer',
    azkarSleep: 'Before Sleep',
    azkarDuaa: 'Supplications',
    azkarCompletedOf: 'Completed',
    azkarReset: 'Reset',
    azkarRepeatReq: 'Target repeats:',
    azkarVirtue: 'Virtue:',
    azkarDone: 'Completed',
    azkarRemaining: 'Remaining:',
    azkarTapCount: 'Tap to count',
    azkarFinished: 'Done',

    tasbeehTitle: 'Digital Tasbeeh Counter',
    tasbeehCurrentDhikr: 'Current Dhikr',
    tasbeehTarget: 'Target:',
    tasbeehOpenTarget: 'Open',
    tasbeehSoundOn: 'Sound On',
    tasbeehSilent: 'Muted',
    tasbeehTapHere: 'Tap to count',
    tasbeehCycle: 'Cycle:',
    tasbeehResetCycle: 'Reset Cycle',
    tasbeehTotal: 'Total Count',
    tasbeehResetBtn: 'Reset',
    tasbeehResetConfirm: 'Reset total Tasbeeh counter?',

    prayerCorresponding: 'Date:',
    prayerMyLocation: 'My Location',
    prayerHeroBadge: 'Live Clock & Next Prayer',
    prayerLabel: 'Prayer',
    prayerAdhanAt: 'Adhan time at',
    prayerCurrentTime: 'Current time:',
    prayerHours: 'Hours',
    prayerMinutes: 'Minutes',
    prayerSeconds: 'Seconds',
    prayerNextBadge: 'Next',
    prayerAdhanTitle: 'Listen to Adhan',
    prayerPlayAdhan: 'Play Adhan',
    prayerStopAdhan: 'Stop',
    prayerAuthorityNote: 'Calculated astronomically using the Egyptian General Authority of Survey (Fajr 19.5°, Isha 17.5°).',
    prayerOfflineNote: 'Works offline accurately when installed on mobile or desktop.',
    prayerEgyptGroup: 'Egypt Governorates (Accurate)',
    prayerOtherGroup: 'Major Islamic Cities',
    prayerGpsError: 'Could not detect GPS location. Please choose a city from the list.',

    qiblaTitle: 'Qibla Direction Compass',
    qiblaNorth: 'N',
    qiblaSouth: 'S',
    qiblaEast: 'E',
    qiblaWest: 'W',
    qiblaKaaba: 'Kaaba',
    qiblaAligned: 'You are facing the Qibla accurately',
    qiblaTurnHint: 'Rotate your phone until the pointer aligns with the Kaaba',
    qiblaEnableCompass: 'Enable Compass Sensor',
    qiblaBearingLabel: 'Qibla Bearing (from North)',
    qiblaDistanceLabel: 'Distance to Makkah',
    qiblaKm: 'km',
    qiblaTip: 'Place your phone flat away from metal objects and electronics for the most accurate reading.',

    widgetBannerTitle: 'Daily Widget & Reflection:',
    widgetReminderBtn: 'Daily Reminder',
    widgetShow: 'Show Widgets',
    widgetHide: 'Hide',
    widgetDailyAyah: 'Verse of the Day',
    widgetReciteSurah: 'Read Surah',
    widgetNextPrayer: 'Next Prayer',
    widgetRemaining: 'Left',
    widgetScheduleLink: 'Full Schedule',
    widgetStreakTitle: 'Daily Streak & Wird',
    widgetMorningTime: 'Time for Morning Adhkar',
    widgetEveningTime: 'Time for Evening Adhkar',
    widgetReadAzkar: 'Read Adhkar',
    widgetContinueKhatmah: 'Continue Khatmah',
    widgetDaysStreak: 'day streak',
  },
  fr: {
    appName: 'Plateforme Al-Noor',
    appSubtitle: 'Saint Coran, Adhkar et Horaires de Prière',
    quran: 'Saint Coran',
    azkar: 'Invocations (Adhkar)',
    tasbeeh: 'Chapelet Électronique',
    prayerTimes: 'Horaires des Prières',
    qibla: 'Direction de la Qibla',
    settings: 'Paramètres',
    quranShort: 'Coran',
    azkarShort: 'Adhkar',
    tasbeehShort: 'Tasbeeh',
    prayerShort: 'Prières',
    qiblaShort: 'Qibla',
    settingsShort: 'Réglages',

    glassMenuBtn: 'Menu Verre',
    downloadApk: 'Télécharger APK',
    offline: 'Hors-ligne',
    widget: 'Widget',
    installApp: 'Installer',
    installShort: 'Installer',
    installCardBtn: 'Installer l’application (Hors-ligne)',
    offlineBanner: 'Vous êtes hors-ligne — affichage du Coran et des horaires enregistrés localement.',
    footerTagline: 'Aumône continue et bienfait',
    offlineCenter: 'Centre Hors-ligne',
    glassMode: 'Mode Verre',
    developedBy: 'Développé par : Web Development Team (Ing. Islam Wael)',

    language: "Langue de l'application",
    languageDesc: "Choisissez votre langue d'affichage préférée",
    theme: 'Thème de Lecture',
    themeDesc: 'Sélectionnez le mode le plus confortable pour vos yeux',
    parchment: 'Manuscrit Parchemin Chaud',
    dark: 'Mode Sombre de Luxe',
    white: 'Mode Clair Pur',
    glass: 'Verre Liquide (Style iPhone)',
    glassMenus: 'Menus en Verre Translucide (iOS)',
    glassMenusDesc: 'Activer la transparence givrée façon iPhone sur les menus',
    font: 'Police Calligraphique',
    fontSize: 'Taille de Police',
    reciter: 'Récitateur Préféré',
    reciterDesc: 'Voix de récitation par défaut',
    governorate: 'Gouvernorat par défaut (Égypte)',
    notifications: 'Rappels et Notifications Intelligents',
    vibration: 'Vibration Haptique sur Tasbeeh',
    offlineMode: 'Fonctionnement Hors-Ligne (PWA)',
    offlineDesc: "L'application fonctionne sans connexion Internet",
    teamCreditsTitle: 'Équipe de Développement',
    teamCreditsSubtitle: 'Droits de Propriété et Développement Logiciel',
    teamName: 'Web Development Team',
    supervision: "Sous la direction de l'Ingénieur Islam Wael",
    managerName: 'Ing. Islam Wael',
    facebookPage: 'Page Facebook: Web Development Team',
    facebookDesc: 'Suivez nos derniers projets et réalisations sur Facebook',
    whatsappChat: 'WhatsApp Direct avec le Responsable',
    whatsappDesc: "Contactez directement l'Ing. Islam Wael sur WhatsApp",
    storageManagement: 'Gestion du Stockage et du Cache',
    clearCache: 'Vider le cache et actualiser',
    cacheCleared: 'Cache vidé avec succès',
    resetCounters: 'Réinitialiser les compteurs de dhikr',
    version: 'Version 2.5.0 (PWA Offline-First)',
    copyright: "Tous droits de développement réservés à Web Development Team sous la direction de l'Ing. Islam Wael.",
    settingsBadge: 'Paramètres & Crédits',
    settingsHeroDesc: 'Personnalisation complète du mode verre, des menus translucides, des langues et des polices.',
    quickGlassMenu: 'Menu Verre Rapide',
    certifiedTeam: 'Équipe Certifiée',
    copied: 'Copié',
    copy: 'Copier',
    close: 'Fermer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    retry: 'Réessayer',

    controlCenterTitle: 'Centre de Contrôle Verre',
    controlCenterSubtitle: 'Menus translucides style iPhone, thème et langue instantanés',
    themeSectionTitle: "Thème de l'application",
    themeGlassShort: 'Verre Liquide',
    themeGlassSub: 'Verre givré iPhone',
    themeParchmentShort: 'Parchemin',
    themeParchmentSub: 'Classique chaud',
    themeDarkShort: 'Sombre',
    themeDarkSub: 'Confort nocturne',
    themeWhiteShort: 'Clair',
    themeWhiteSub: 'Haute clarté',
    glassMenusAutoOn: 'Activé automatiquement dans le thème Verre',
    quickNavTitle: 'Navigation Rapide',
    quranFontSizeTitle: 'Police et Taille du Coran',
    fontUthmani: 'Uthmani',
    fontNaskh: 'Naskh',
    fontTajawal: 'Tajawal',
    widgetTile: 'Widget',
    apkTile: 'App APK',

    surahIndex: 'Index des Sourates',
    bookmarks: 'Signets',
    khatmahLabel: 'Khatmah:',
    streakLabel: 'Série:',
    fontAndTheme: 'Police & Thème',
    textView: 'Texte',
    imageView: 'Image Mushaf',
    tafseer: 'Tafsir',
    quoteCard: 'Carte Verset',
    bookmarkSaved: 'Enregistré',
    saveBookmark: 'Signet',
    surahWord: 'Sourate',
    juzWord: 'Juz',
    pageWord: 'Page',
    prevPage: 'Préc.',
    nextPage: 'Suiv.',
    jumpToPage: 'Aller à la page :',
    go: 'Aller',
    quickJump: 'Saut rapide :',
    startOfSurah: 'Début',
    reciterLabel: 'Récitateur :',
    hifzRepeat: 'Répétition Hifz',
    downloadOffline: 'Hors-ligne',
    savingOffline: 'Enregistrement',
    offlineSaved: 'Enregistré ✓',
    saveToPhone: 'Télécharger MP3',
    savingToPhone: 'Téléchargement',
    downloadCenter: 'Téléchargements',
    playSurah: 'Écouter Sourate',
    stopAudio: 'Arrêter',
    searchSurahPlaceholder: 'Rechercher une sourate...',
    juzIndexTitle: 'Index des 30 Juz',
    surahsListTitle: 'Sourates du Coran (114)',
    smartBookmarksTitle: 'Signets Intelligents Colorés',
    addBookmarkHere: '+ Ajouter un signet ici',
    allFilter: 'Tous',
    noBookmarksInCat: 'Aucun signet dans cette catégorie',
    backToMushaf: 'Retour au Mushaf',
    goToPage: 'Ouvrir',
    ayahCopied: 'Verset copié',
    designCard: 'Créer Carte',
    loadingPage: 'Chargement des versets...',
    imageLoadError: "Impossible de charger l'image de cette page — réessayez.",
    showTextView: 'Afficher le Texte',
    audioDownloadFailed: 'Échec du téléchargement — vérifiez votre connexion.',

    offlineModalTitle: 'Gestionnaire Audio Hors-Ligne',
    offlineModalSubtitle: 'Enregistrez le Coran et les récitations sur votre appareil sans Internet',
    quranTextReadyTitle: 'Texte Complet du Coran (604 pages) Disponible Hors-Ligne',
    quranTextReadyDesc: 'Toutes les sourates fonctionnent directement depuis le stockage local (IndexedDB).',
    statusReady: 'Prêt',
    statusSyncing: 'Sync...',
    selectReciterDownload: 'Récitateur pour téléchargement :',
    storageUsedLabel: 'Stockage utilisé :',
    ofWord: 'sur',
    surahsSavedOffline: 'sourates enregistrées',
    quickBatchTitle: 'Téléchargement rapide :',
    downloadingLabel: 'Téléchargement :',
    downloadTopSurahs: 'Sourates Essentielles (Kahf, Yasin, Mulk...)',
    downloadJuzAmma: 'Tout le Juz Amma (37 sourates)',
    offlineNoNetNote: 'Vous êtes hors-ligne. Reconnectez-vous pour télécharger de nouvelles sourates.',
    searchOfflinePlaceholder: 'Rechercher une sourate à télécharger...',
    readSurah: 'Lire',
    offlineBadge: 'Hors-ligne',
    offlineFooterNote: 'Fonctionne en autonomie hors-ligne',
    downloadApkAndroid: 'Télécharger APK Android',
    downloadErrorPrefix: 'Échec :',
    refresh: 'Actualiser',

    azkarMorning: 'Matin',
    azkarEvening: 'Soir',
    azkarAfterPrayer: 'Après Prière',
    azkarSleep: 'Sommeil',
    azkarDuaa: 'Invocations',
    azkarCompletedOf: 'Complétés',
    azkarReset: 'Réinitialiser',
    azkarRepeatReq: 'Répétitions :',
    azkarVirtue: 'Mérite :',
    azkarDone: 'Terminé',
    azkarRemaining: 'Restant :',
    azkarTapCount: 'Appuyer',
    azkarFinished: 'Terminé',

    tasbeehTitle: 'Chapelet Électronique',
    tasbeehCurrentDhikr: 'Dhikr Actuel',
    tasbeehTarget: 'Objectif :',
    tasbeehOpenTarget: 'Libre',
    tasbeehSoundOn: 'Son Activé',
    tasbeehSilent: 'Muet',
    tasbeehTapHere: 'Appuyer',
    tasbeehCycle: 'Cycle :',
    tasbeehResetCycle: 'Réinitialiser Cycle',
    tasbeehTotal: 'Total',
    tasbeehResetBtn: 'Effacer',
    tasbeehResetConfirm: 'Réinitialiser le total du Tasbeeh ?',

    prayerCorresponding: 'Date :',
    prayerMyLocation: 'Ma Position',
    prayerHeroBadge: 'Heure & Prochaine Prière',
    prayerLabel: 'Prière',
    prayerAdhanAt: 'Adhan à',
    prayerCurrentTime: 'Heure actuelle :',
    prayerHours: 'Heures',
    prayerMinutes: 'Minutes',
    prayerSeconds: 'Secondes',
    prayerNextBadge: 'Prochaine',
    prayerAdhanTitle: "Écouter l'Adhan",
    prayerPlayAdhan: "Lire l'Adhan",
    prayerStopAdhan: 'Arrêter',
    prayerAuthorityNote: "Calculé selon l'Autorité Égyptienne d'Arpentage (Fajr 19.5°, Isha 17.5°).",
    prayerOfflineNote: "Fonctionne hors-ligne avec précision une fois installé.",
    prayerEgyptGroup: "Gouvernorats d'Égypte",
    prayerOtherGroup: 'Grandes Villes Islamiques',
    prayerGpsError: 'Position GPS introuvable. Choisissez une ville.',

    qiblaTitle: 'Boussole de la Qibla',
    qiblaNorth: 'N',
    qiblaSouth: 'S',
    qiblaEast: 'E',
    qiblaWest: 'O',
    qiblaKaaba: 'Kaaba',
    qiblaAligned: 'Vous faites face à la Qibla',
    qiblaTurnHint: 'Tournez votre téléphone vers la Kaaba',
    qiblaEnableCompass: 'Activer la Boussole',
    qiblaBearingLabel: 'Angle Qibla (du Nord)',
    qiblaDistanceLabel: 'Distance vers La Mecque',
    qiblaKm: 'km',
    qiblaTip: 'Posez le téléphone à plat loin des métaux pour une mesure précise.',

    widgetBannerTitle: 'Widget & Méditation :',
    widgetReminderBtn: 'Rappel',
    widgetShow: 'Afficher',
    widgetHide: 'Masquer',
    widgetDailyAyah: 'Verset du Jour',
    widgetReciteSurah: 'Lire Sourate',
    widgetNextPrayer: 'Prochaine Prière',
    widgetRemaining: 'Reste',
    widgetScheduleLink: 'Horaires',
    widgetStreakTitle: 'Série & Wird',
    widgetMorningTime: 'Heure des Adhkar du matin',
    widgetEveningTime: 'Heure des Adhkar du soir',
    widgetReadAzkar: 'Lire Adhkar',
    widgetContinueKhatmah: 'Continuer Khatmah',
    widgetDaysStreak: 'jours',
  },
  ur: {
    appName: 'النور پلیٹ فارم',
    appSubtitle: 'قرآن مجید، اذکار اور نماز کے اوقات',
    quran: 'قرآن مجید',
    azkar: 'مسلم اذکار',
    tasbeeh: 'ڈیجیٹل تسبیح',
    prayerTimes: 'نماز کے اوقات',
    qibla: 'قبلہ رخ',
    settings: 'ترتیبات',
    quranShort: 'قرآن',
    azkarShort: 'اذکار',
    tasbeehShort: 'تسبیح',
    prayerShort: 'اوقات',
    qiblaShort: 'قبلہ',
    settingsShort: 'ترتیبات',

    glassMenuBtn: 'گلاس مینیو',
    downloadApk: 'APK ڈاؤنلوڈ',
    offline: 'آف لائن',
    widget: 'وجٹ',
    installApp: 'انسٹال کریں',
    installShort: 'انسٹال',
    installCardBtn: 'ایپ انسٹال کریں (آف لائن دستیاب)',
    offlineBanner: 'آپ آف لائن ہیں — مقامی طور پر محفوظ قرآن اور نماز کے اوقات دکھائے جا رہے ہیں۔',
    footerTagline: 'صدقہ جاریہ اور مستقل خیر',
    offlineCenter: 'آف لائن سینٹر',
    glassMode: 'گلاس موڈ',
    developedBy: 'تیاری: Web Development Team (انجینئر اسلام وائل)',

    language: 'ایپلی کیشن کی زبان',
    languageDesc: 'اپنی پسندیدہ زبان کا انتخاب کریں',
    theme: 'پڑھنے کا انداز اور تھیم',
    themeDesc: 'اپنی آنکھوں کے لیے آرام دہ تھیم منتخب کریں',
    parchment: 'روایتی مخطوطہ انداز',
    dark: 'لگژری ڈارک موڈ',
    white: 'روشن لائٹ موڈ',
    glass: 'شیشے کا شفاف تھیم (iOS Glass)',
    glassMenus: 'شفاف گلاس مینیوز (آئی فون اسٹائل)',
    glassMenusDesc: 'تمام مینیوز اور بارز پر آئی فون جیسا شفاف شیشہ فعال کریں',
    font: 'قرآنی خط',
    fontSize: 'فونٹ سائز',
    reciter: 'پسندیدہ قاری',
    reciterDesc: 'تمام سورتوں کے لیے تلاوت کی آواز',
    governorate: 'مصر کے شہر اور گورنریٹس',
    notifications: 'سمارٹ الرٹس اور روزانہ اذکار',
    vibration: 'تسبیح پر وائبریشن',
    offlineMode: 'آف لائن دستیابی (PWA)',
    offlineDesc: 'ایپ انٹرنیٹ کنکشن کے بغیر مکمل طور پر فعال ہے',
    teamCreditsTitle: 'ایپ ڈویلپمنٹ ٹیم کے حقوق',
    teamCreditsSubtitle: 'کاپی رائٹ اور سافٹ ویئر انجینئرنگ',
    teamName: 'Web Development Team',
    supervision: 'زیر نگرانی و انتظام: انجینئر اسلام وائل',
    managerName: 'انجینئر اسلام وائل',
    facebookPage: 'فیس بک پیج: Web Development Team',
    facebookDesc: 'فیس بک پر ہماری ٹیم کے تازہ ترین پروجیکٹس دیکھیں',
    whatsappChat: 'ٹیم مینیجر سے براہ راست واٹس ایپ رابطہ',
    whatsappDesc: 'انجینئر اسلام وائل سے براہ راست واٹس ایپ پر رابطہ کریں',
    storageManagement: 'اسٹوریج اور کیشے کی ترتیبات',
    clearCache: 'کیشے صاف کریں اور ریفریش کریں',
    cacheCleared: 'کیشے کامیابی سے صاف کر دیا گیا',
    resetCounters: 'تمام کاؤنٹرز ری سیٹ کریں',
    version: 'ورژن 2.5.0 (PWA Offline-First)',
    copyright: 'تمام جملہ حقوق برائے ویب ڈویلپمنٹ ٹیم (Web Development Team) زیر نگرانی انجینئر اسلام وائل محفوظ ہیں۔',
    settingsBadge: 'ایپ ترتیبات اور حقوق',
    settingsHeroDesc: 'شفاف گلاس موڈ، زبان، خط اور آواز کی مکمل ترتیبات۔',
    quickGlassMenu: 'فوری گلاس مینیو',
    certifiedTeam: 'مصدقہ ٹیم',
    copied: 'کاپی ہو گیا',
    copy: 'کاپی',
    close: 'بند کریں',
    cancel: 'منسوخ',
    save: 'محفوظ کریں',
    retry: 'دوبارہ کوشش کریں',

    controlCenterTitle: 'گلاس کنٹرول سینٹر',
    controlCenterSubtitle: 'آئی فون انداز شفاف مینیو اور فوری تھیم و زبان کی تبدیلی',
    themeSectionTitle: 'ایپ تھیم اور انداز',
    themeGlassShort: 'گلاس تھیم',
    themeGlassSub: 'آئی فون شفاف شیشہ',
    themeParchmentShort: 'مخطوطہ',
    themeParchmentSub: 'روایتی گرم انداز',
    themeDarkShort: 'ڈارک موڈ',
    themeDarkSub: 'رات کے لیے آرام دہ',
    themeWhiteShort: 'لائٹ موڈ',
    themeWhiteSub: 'واضح اور روشن',
    glassMenusAutoOn: 'گلاس تھیم میں خودکار طور پر فعال',
    quickNavTitle: 'فوری نیویگیشن',
    quranFontSizeTitle: 'قرآنی خط اور سائز',
    fontUthmani: 'عثمانی',
    fontNaskh: 'نسخ',
    fontTajawal: 'تجوال',
    widgetTile: 'اسکرین وجٹ',
    apkTile: 'APK ایپ',

    surahIndex: 'سورتوں کی فہرست',
    bookmarks: 'بک مارکس',
    khatmahLabel: 'ختمہ:',
    streakLabel: 'تسلسل:',
    fontAndTheme: 'خط اور تھیم',
    textView: 'متن آیات',
    imageView: 'مصحف تصویر',
    tafseer: 'تفسیر',
    quoteCard: 'آیت کارڈ',
    bookmarkSaved: 'محفوظ ہے',
    saveBookmark: 'بک مارک',
    surahWord: 'سورہ',
    juzWord: 'پارہ',
    pageWord: 'صفحہ',
    prevPage: 'پچھلا',
    nextPage: 'اگلا',
    jumpToPage: 'صفحہ پر جائیں:',
    go: 'جائیں',
    quickJump: 'فوری:',
    startOfSurah: 'ابتدائے سورہ',
    reciterLabel: 'قاری:',
    hifzRepeat: 'حفظ تکرار',
    downloadOffline: 'آف لائن محفوظ کریں',
    savingOffline: 'محفوظ ہو رہا ہے',
    offlineSaved: 'آف لائن ✓',
    saveToPhone: 'فون میں محفوظ کریں',
    savingToPhone: 'ڈاؤن لوڈ ہو رہا ہے',
    downloadCenter: 'ڈاؤنلوڈ سینٹر',
    playSurah: 'تلاوت',
    stopAudio: 'روکیں',
    searchSurahPlaceholder: 'سورہ کا نام یا نمبر تلاش کریں...',
    juzIndexTitle: 'تیس پاروں کی فہرست',
    surahsListTitle: 'قرآنی سورتیں (114)',
    smartBookmarksTitle: 'رنگین سمارٹ بک مارکس',
    addBookmarkHere: '+ اس صفحہ پر بک مارک لگائیں',
    allFilter: 'سب',
    noBookmarksInCat: 'اس زمرے میں کوئی بک مارک نہیں',
    backToMushaf: 'مصحف پر واپس',
    goToPage: 'کھولیں',
    ayahCopied: 'آیت کاپی ہو گئی',
    designCard: 'کارڈ بنائیں',
    loadingPage: 'آیات لوڈ ہو رہی ہیں...',
    imageLoadError: 'تصویر لوڈ نہیں ہو سکی — دوبارہ کوشش کریں۔',
    showTextView: 'متن دکھائیں',
    audioDownloadFailed: 'آڈیو ڈاؤنلوڈ ناکام ہو گیا — کنکشن چیک کریں۔',

    offlineModalTitle: 'آف لائن آڈیو ڈاؤنلوڈ سینٹر',
    offlineModalSubtitle: 'انٹرنیٹ کے بغیر تلاوت کے لیے سورتیں محفوظ کریں',
    quranTextReadyTitle: 'مکمل قرآن (604 صفحات) آف لائن محفوظ ہے',
    quranTextReadyDesc: 'تمام سورتیں بغیر انٹرنیٹ کے مقامی اسٹوریج (IndexedDB) سے چلتی ہیں۔',
    statusReady: 'ہمیشہ تیار',
    statusSyncing: 'مطابقت پذیر',
    selectReciterDownload: 'ڈاؤنلوڈ کے لیے قاری:',
    storageUsedLabel: 'استعمال شدہ جگہ:',
    ofWord: 'میں سے',
    surahsSavedOffline: 'سورتیں آف لائن محفوظ',
    quickBatchTitle: 'فوری بیچ ڈاؤنلوڈ:',
    downloadingLabel: 'ڈاؤنلوڈ ہو رہا ہے:',
    downloadTopSurahs: 'اہم سورتیں (کہف، یس، ملک...)',
    downloadJuzAmma: 'مکمل پارہ عم (37 سورتیں)',
    offlineNoNetNote: 'آپ آف لائن ہیں۔ نئی سورتوں کے لیے انٹرنیٹ سے جڑیں۔',
    searchOfflinePlaceholder: 'ڈاؤنلوڈ کے لیے سورہ تلاش کریں...',
    readSurah: 'پڑھیں',
    offlineBadge: 'آف لائن',
    offlineFooterNote: 'مکمل آف لائن ایپ',
    downloadApkAndroid: 'Android APK ڈاؤنلوڈ',
    downloadErrorPrefix: 'خرابی:',
    refresh: 'تازہ کریں',

    azkarMorning: 'صبح کے اذکار',
    azkarEvening: 'شام کے اذکار',
    azkarAfterPrayer: 'نماز کے بعد',
    azkarSleep: 'سونے کے اذکار',
    azkarDuaa: 'مسنون دعائیں',
    azkarCompletedOf: 'مکمل ہوئے',
    azkarReset: 'ری سیٹ',
    azkarRepeatReq: 'تعداد:',
    azkarVirtue: 'فضیلت:',
    azkarDone: 'مکمل',
    azkarRemaining: 'باقی:',
    azkarTapCount: 'گنتی کریں',
    azkarFinished: 'مکمل',

    tasbeehTitle: 'ڈیجیٹل تسبیح',
    tasbeehCurrentDhikr: 'موجودہ ذکر',
    tasbeehTarget: 'ہدف:',
    tasbeehOpenTarget: 'لا محدود',
    tasbeehSoundOn: 'آواز فعال',
    tasbeehSilent: 'خاموش',
    tasbeehTapHere: 'تسبیح کے لیے دبائیں',
    tasbeehCycle: 'دور:',
    tasbeehResetCycle: 'دور ری سیٹ',
    tasbeehTotal: 'کل تسبیح',
    tasbeehResetBtn: 'صفر کریں',
    tasbeehResetConfirm: 'کل تسبیح کاؤنٹر صفر کریں؟',

    prayerCorresponding: 'تاریخ:',
    prayerMyLocation: 'میرا مقام',
    prayerHeroBadge: 'وقت اور اگلی نماز',
    prayerLabel: 'نماز',
    prayerAdhanAt: 'اذان کا وقت',
    prayerCurrentTime: 'موجودہ وقت:',
    prayerHours: 'گھنٹے',
    prayerMinutes: 'منٹ',
    prayerSeconds: 'سیکنڈ',
    prayerNextBadge: 'اگلی',
    prayerAdhanTitle: 'اذان سنیں',
    prayerPlayAdhan: 'اذان چلائیں',
    prayerStopAdhan: 'روکیں',
    prayerAuthorityNote: 'مصری سروے اتھارٹی کے معیار کے مطابق حساب (فجر 19.5°، عشاء 17.5°)۔',
    prayerOfflineNote: 'انسٹال ہونے کے بعد مکمل طور پر آف لائن کام کرتی ہے۔',
    prayerEgyptGroup: 'مصر کے شہر',
    prayerOtherGroup: 'اہم اسلامی شہر',
    prayerGpsError: 'مقام معلوم نہ ہو سکا، فہرست سے منتخب کریں۔',

    qiblaTitle: 'قبلہ رخ قطب نما',
    qiblaNorth: 'N (شمال)',
    qiblaSouth: 'S (جنوب)',
    qiblaEast: 'E (مشرق)',
    qiblaWest: 'W (مغرب)',
    qiblaKaaba: 'کعبہ',
    qiblaAligned: 'آپ کا رخ قبلہ کی طرف درست ہے',
    qiblaTurnHint: 'فون گھمائیں جب تک نشان کعبہ کے برابر نہ ہو جائے',
    qiblaEnableCompass: 'قطب نما سینسر فعال کریں',
    qiblaBearingLabel: 'قبلہ کا زاویہ',
    qiblaDistanceLabel: 'مکہ مکرمہ سے فاصلہ',
    qiblaKm: 'کلومیٹر',
    qiblaTip: 'درست سمت کے لیے فون کو سیدھا اور دھاتوں سے دور رکھیں۔',

    widgetBannerTitle: 'روزانہ وجٹ اور تدبر:',
    widgetReminderBtn: 'یاد دہانی',
    widgetShow: 'دکھائیں',
    widgetHide: 'چھپائیں',
    widgetDailyAyah: 'آج کی آیت',
    widgetReciteSurah: 'تلاوت کریں',
    widgetNextPrayer: 'اگلی نماز',
    widgetRemaining: 'باقی',
    widgetScheduleLink: 'مکمل شیڈول',
    widgetStreakTitle: 'روزانہ کا ورد',
    widgetMorningTime: 'صبح کے اذکار کا وقت',
    widgetEveningTime: 'شام کے اذکار کا وقت',
    widgetReadAzkar: 'اذکار پڑھیں',
    widgetContinueKhatmah: 'ختمہ جاری رکھیں',
    widgetDaysStreak: 'دن مسلسل',
  },
};
