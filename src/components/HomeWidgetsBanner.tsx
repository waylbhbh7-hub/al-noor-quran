import React, { useState, useEffect } from 'react';
import {
  Clock,
  BookOpen,
  Flame,
  ChevronLeft,
  Bell,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { DAILY_REFLECTIONS } from '../data/dailyReflections';
import { POPULAR_CITIES, calculatePrayerTimes, getHijriDate } from '../utils/prayerTimes';
import { loadReadingAnalytics } from '../utils/analytics';
import { loadKhatmahPlan } from '../utils/khatmah';
import { CityLocation, AppTab } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface HomeWidgetsBannerProps {
  onNavigateTab: (tab: AppTab) => void;
  onJumpToQuranPage: (page: number) => void;
  onOpenWidgetModal?: () => void;
}

export const HomeWidgetsBanner: React.FC<HomeWidgetsBannerProps> = ({
  onNavigateTab,
  onOpenWidgetModal,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t, language } = useLanguage();
  const locale = language === 'en' ? 'en-US' : language === 'fr' ? 'fr-FR' : language === 'ur' ? 'ur-PK' : 'ar-EG';
  const isGlassActive = glassMenus || themeMode === 'glass';

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('alnoor_widgets_collapsed') === 'true';
  });

  const [reflectionIndex] = useState<number>(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    return dayOfYear % DAILY_REFLECTIONS.length;
  });

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [city] = useState<CityLocation>(() => {
    const saved = localStorage.getItem('alnoor_city');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return POPULAR_CITIES[0];
      }
    }
    return POPULAR_CITIES[0];
  });

  const [analytics] = useState(() => loadReadingAnalytics());
  const [khatmah] = useState(() => loadKhatmahPlan());
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleCollapse = () => {
    const nextState = !isCollapsed;
    setIsCollapsed(nextState);
    localStorage.setItem('alnoor_widgets_collapsed', String(nextState));
  };

  const prayers = calculatePrayerTimes(currentTime, city.latitude, city.longitude, city.timezone);
  const hijri = getHijriDate(currentTime);

  const nowMs = currentTime.getTime();
  let nextPrayer = prayers.find(p => p.timestamp > nowMs);
  if (!nextPrayer) nextPrayer = prayers[0];

  let diffMs = (nextPrayer?.timestamp ?? 0) - nowMs;
  if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000;

  const hoursRemaining = Math.floor(diffMs / (1000 * 60 * 60));
  const minutesRemaining = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const secondsRemaining = Math.floor((diffMs % (1000 * 60)) / 1000);

  const currentReflection = DAILY_REFLECTIONS[reflectionIndex] || DAILY_REFLECTIONS[0];

  const handleEnableNotifications = async () => {
    if (!('Notification' in window)) {
      setNotificationMsg('المتصفح لا يدعم نظام الإشعارات المباشرة.');
      setTimeout(() => setNotificationMsg(null), 3000);
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification('تطبيق النور والفرقان', {
          body: `«${currentReflection.ayahText}» - ${currentReflection.reflection}`,
          icon: '/icon.svg',
        });
        setNotificationMsg('تم تفعيل إشعارات الورد والتدبر بنجاح!');
      } else {
        setNotificationMsg('يرجى السماح بالإشعارات من إعدادات المتصفح.');
      }
    } catch {
      setNotificationMsg('تم حفظ تفضيل التذكير اليومي.');
    }
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  const currentHour = currentTime.getHours();
  const isMorningAzkarTime = currentHour >= 4 && currentHour < 15;

  return (
    <div
      className={`w-full border-b transition-all select-none ${
        themeMode === 'glass'
          ? 'bg-white/[0.04] backdrop-blur-md border-white/15'
          : isDarkSurface
            ? 'bg-[#18181D] border-zinc-800'
            : themeMode === 'white'
              ? 'bg-slate-50/90 border-slate-200'
              : 'bg-[#FAF5EB] border-[#E6DBBE]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5">
        {/* Banner Top Row */}
        <div className={`flex items-center justify-between text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#6B5E4C]'}`}>
          <div className="flex items-center gap-2">
            <Sparkles className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <span className={`font-semibold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
              {t.widgetBannerTitle}
            </span>
            <span className={`hidden sm:inline font-mono font-medium ${isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'}`}>
              {hijri.formatted}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {onOpenWidgetModal && (
              <button
                onClick={onOpenWidgetModal}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  isGlassActive
                    ? isDarkSurface
                      ? 'ios-glass-tile text-amber-200'
                      : 'ios-glass-tile text-[#8C6819]'
                    : isDarkSurface
                      ? 'bg-amber-400/20 hover:bg-amber-400/30 text-amber-200'
                      : 'bg-[#E8D8B8] hover:bg-[#DEC99F] text-[#6B4E10]'
                }`}
                title="ودجيت الهاتف وخلفية شاشة القفل"
              >
                <Smartphone className="w-3 h-3" />
                <span>ودجيت الهاتف</span>
              </button>
            )}

            <button
              onClick={handleEnableNotifications}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                isGlassActive
                  ? isDarkSurface
                    ? 'ios-glass-tile text-slate-200'
                    : 'ios-glass-tile text-[#604E35]'
                  : isDarkSurface
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-slate-200'
                    : 'bg-[#EDE1C8] hover:bg-[#E2D4B5] text-[#604E35]'
              }`}
              title={t.widgetReminderBtn}
            >
              <Bell className={`w-3 h-3 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
              <span className="hidden md:inline">{t.widgetReminderBtn}</span>
            </button>

            <button
              onClick={toggleCollapse}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                isDarkSurface
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-[#7A6C58] hover:text-[#2E2820] hover:bg-[#EAE0CA]'
              }`}
              title={isCollapsed ? t.widgetShow : t.widgetHide}
            >
              <span className="text-[11px]">{isCollapsed ? t.widgetShow : t.widgetHide}</span>
              {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {notificationMsg && (
          <div
            className={`mt-2 text-xs text-center py-1.5 px-3 rounded-xl font-medium border ${
              themeMode === 'glass'
                ? 'themed-subcard text-slate-100'
                : isDarkSurface
                  ? 'bg-zinc-800 text-slate-100 border-zinc-700'
                  : 'bg-[#EAE2CE] text-[#3D3325] border-[#D5C7AA]'
            }`}
          >
            {notificationMsg}
          </div>
        )}

        {/* Expandable Home Widgets Grid */}
        {!isCollapsed && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3.5">
            {/* Widget 1: Daily Reflection */}
            <div
              className={`p-3.5 border rounded-2xl shadow-2xs flex flex-col justify-between text-right ${
                themeMode === 'glass'
                  ? 'themed-card'
                  : isDarkSurface
                    ? 'bg-[#202026] border-zinc-800'
                    : 'bg-white/95 border-[#E0D4BA]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t.widgetDailyAyah}</span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-md font-medium ${
                      themeMode === 'glass'
                        ? 'bg-white/10 text-slate-200'
                        : isDarkSurface
                          ? 'bg-zinc-800 text-zinc-300'
                          : 'bg-[#F4ECDB] text-[#7A694E]'
                    }`}
                  >
                    {currentReflection.theme}
                  </span>
                </div>
                <p className={`font-quran text-sm leading-relaxed my-1 ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                  « {currentReflection.ayahText} »
                </p>
                <p className={`text-[11px] leading-normal line-clamp-2 mt-1 ${isDarkSurface ? 'text-slate-300' : 'text-[#6B5E4C]'}`}>
                  {currentReflection.reflection}
                </p>
              </div>

              <div
                className={`mt-2 pt-2 border-t flex items-center justify-between text-[11px] ${
                  isDarkSurface ? 'border-white/10' : 'border-[#F0E6D2]'
                }`}
              >
                <span className={`font-amiri font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                  سورة {currentReflection.surahName} : {currentReflection.ayahNumber}
                </span>
                <button
                  onClick={() => onNavigateTab('quran')}
                  className={`hover:underline flex items-center gap-0.5 font-semibold cursor-pointer ${
                    isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                  }`}
                >
                  <span>{t.widgetReciteSurah}</span>
                  <ChevronLeft className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Widget 2: Next Prayer & Live Clock */}
            <div
              className={`p-3.5 border rounded-2xl shadow-2xs flex flex-col justify-between text-right ${
                themeMode === 'glass'
                  ? 'themed-card'
                  : isDarkSurface
                    ? 'bg-[#202026] border-zinc-800'
                    : 'bg-white/95 border-[#E0D4BA]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t.widgetNextPrayer} ({city.name})</span>
                  </div>
                  <span className={`text-[10px] font-mono ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                    {currentTime.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-baseline justify-between my-1">
                  <div>
                    <span className={`text-base font-bold font-amiri ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                      صلاة {nextPrayer?.name}
                    </span>
                    <span className={`text-xs mr-2 font-mono font-semibold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                      {nextPrayer?.timeStr}
                    </span>
                  </div>
                  <div
                    className={`text-left font-mono text-xs font-bold px-2 py-0.5 rounded-lg border ${
                      themeMode === 'glass'
                        ? 'bg-amber-400/15 text-amber-200 border-amber-300/30'
                        : isDarkSurface
                          ? 'bg-zinc-800 text-amber-300 border-zinc-700'
                          : 'text-[#8C6819] bg-[#FBF5E9] border-[#E6DAC0]'
                    }`}
                  >
                    {t.widgetRemaining} {String(hoursRemaining).padStart(2, '0')}:{String(minutesRemaining).padStart(2, '0')}:{String(secondsRemaining).padStart(2, '0')}
                  </div>
                </div>

                <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  توقيت دقيق بحسب الهيئة المصرية العامة للمساحة.
                </p>
              </div>

              <div
                className={`mt-2 pt-2 border-t flex items-center justify-between text-[11px] ${
                  isDarkSurface ? 'border-white/10' : 'border-[#F0E6D2]'
                }`}
              >
                <span className={isDarkSurface ? 'text-slate-400' : 'text-[#8C7A65]'}>مواقيت كل محافظات مصر</span>
                <button
                  onClick={() => onNavigateTab('prayer')}
                  className={`hover:underline flex items-center gap-0.5 font-semibold cursor-pointer ${
                    isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                  }`}
                >
                  <span>{t.widgetScheduleLink}</span>
                  <ChevronLeft className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Widget 3: Khatmah Streak & Azkar Fast Tracker */}
            <div
              className={`p-3.5 border rounded-2xl shadow-2xs flex flex-col justify-between text-right ${
                themeMode === 'glass'
                  ? 'themed-card'
                  : isDarkSurface
                    ? 'bg-[#202026] border-zinc-800'
                    : 'bg-white/95 border-[#E0D4BA]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                    <Flame className="w-3.5 h-3.5 text-amber-500 fill-current" />
                    <span>{t.widgetStreakTitle}</span>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      themeMode === 'glass'
                        ? 'bg-amber-400/20 text-amber-200'
                        : isDarkSurface
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'text-amber-700 bg-amber-50'
                    }`}
                  >
                    {analytics.currentStreak} {t.widgetDaysStreak}
                  </span>
                </div>

                <div className="my-1 flex items-center justify-between">
                  <div>
                    <span className={`text-xs font-bold block ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                      {isMorningAzkarTime ? t.widgetMorningTime : t.widgetEveningTime}
                    </span>
                    <span className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                      الورد القرآني: {khatmah.targetPagesPerDay} صفحات يومياً
                    </span>
                  </div>

                  <div
                    className={`w-10 h-10 rounded-full border flex flex-col items-center justify-center font-mono ${
                      themeMode === 'glass'
                        ? 'bg-amber-400/20 border-amber-300/35'
                        : isDarkSurface
                          ? 'bg-zinc-800 border-zinc-700'
                          : 'bg-[#FAF5EA] border-[#D5C7AA]'
                    }`}
                  >
                    <span className={`text-[10px] font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                      {Math.round((khatmah.currentPage / 604) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`mt-2 pt-2 border-t flex items-center justify-between text-[11px] ${
                  isDarkSurface ? 'border-white/10' : 'border-[#F0E6D2]'
                }`}
              >
                <button
                  onClick={() => onNavigateTab('azkar')}
                  className={`hover:underline flex items-center gap-0.5 font-semibold cursor-pointer ${
                    isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                  }`}
                >
                  <span>{t.widgetReadAzkar}</span>
                  <ChevronLeft className="w-3 h-3" />
                </button>

                <button
                  onClick={() => onNavigateTab('quran')}
                  className={`hover:underline flex items-center gap-0.5 font-semibold cursor-pointer ${
                    isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                  }`}
                >
                  <span>{t.widgetContinueKhatmah}</span>
                  <ChevronLeft className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
