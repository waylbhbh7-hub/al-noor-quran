import React, { useState, useEffect } from 'react';
import {
  Clock,
  BookOpen,
  Calendar,
  Flame,
  ArrowRight,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  ExternalLink,
  WifiOff
} from 'lucide-react';
import { DAILY_REFLECTIONS } from '../data/dailyReflections';
import { calculatePrayerTimes, getHijriDate } from '../utils/prayerTimes';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { loadReadingAnalytics } from '../utils/analytics';
import { loadKhatmahPlan } from '../utils/khatmah';
import { CityLocation } from '../types';
import { useTheme } from '../context/ThemeContext';

interface StandaloneWidgetViewProps {
  widgetType: 'prayer' | 'ayah' | 'azkar' | 'khatmah';
  onOpenFullApp: () => void;
}

export const StandaloneWidgetView: React.FC<StandaloneWidgetViewProps> = ({
  widgetType,
  onOpenFullApp,
}) => {
  const { themeMode } = useTheme();
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [city] = useState<CityLocation>(() => {
    const saved = localStorage.getItem('alnoor_city');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return EGYPT_GOVERNORATES[0];
      }
    }
    return EGYPT_GOVERNORATES[0];
  });

  const [analytics] = useState(() => loadReadingAnalytics());
  const [khatmah] = useState(() => loadKhatmahPlan());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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

  // Reflection for today
  const reflectionIndex = (() => {
    const start = new Date(currentTime.getFullYear(), 0, 0);
    const diff = currentTime.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay) % DAILY_REFLECTIONS.length;
  })();
  const reflection = DAILY_REFLECTIONS[reflectionIndex] || DAILY_REFLECTIONS[0];

  const currentHour = currentTime.getHours();
  const isMorning = currentHour >= 4 && currentHour < 15;

  return (
    <div
      className={`min-h-screen text-[#FAF7F2] p-4 flex flex-col items-center justify-center font-sans select-none ${
        themeMode === 'glass' ? 'glass-wallpaper-mesh' : 'bg-[#1A1816]'
      }`}
    >
      {/* Top Standalone Bar */}
      <div className="w-full max-w-sm flex items-center justify-between text-xs text-[#C7B7A1] mb-3 px-1">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>ودجيت الشاشة الرئيسية للجهاز (أوفلاين)</span>
        </span>
        <button
          onClick={onOpenFullApp}
          className="flex items-center gap-1 text-[#E5C378] hover:underline font-bold cursor-pointer"
        >
          <span>فتح التطبيق كاملاً</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* Widget Container - Shaped like native Android / iOS widget card */}
      <div
        className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl relative overflow-hidden text-right border ${
          themeMode === 'glass'
            ? 'glass-card-surface border-white/25'
            : 'bg-gradient-to-br from-[#29231D] to-[#1E1A16] border-2 border-[#C59B27]/40'
        }`}
      >
        {/* Glow Flourish */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#C59B27]/10 rounded-full blur-2xl pointer-events-none" />

        {/* 1. Prayer Times Widget View */}
        {widgetType === 'prayer' && (
          <div>
            <div className="flex items-center justify-between border-b border-[#3E352B] pb-3 mb-3">
              <div>
                <span className="text-[11px] text-[#A89882] block">ساعة مصر والمواقيت</span>
                <span className="font-amiri font-bold text-sm text-[#E5C378]">
                  {city.name} · {hijri.formatted}
                </span>
              </div>
              <div className="text-left font-mono text-base font-bold text-white bg-black/40 px-2.5 py-1 rounded-lg border border-white/10">
                {currentTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </div>

            <div className="my-3 text-center">
              <span className="text-xs text-[#B5A591]">الصلاة القادمة</span>
              <h2 className="text-2xl font-bold font-amiri text-white my-0.5">
                صلاة {nextPrayer?.name}
              </h2>
              <div className="font-mono text-xs font-semibold text-[#E5C378] bg-[#C59B27]/15 inline-block px-3 py-1 rounded-full border border-[#C59B27]/30 my-1">
                متبقي {String(hoursRemaining).padStart(2, '0')}:{String(minutesRemaining).padStart(2, '0')}:{String(secondsRemaining).padStart(2, '0')}
              </div>
            </div>

            {/* Prayers grid mini */}
            <div className="grid grid-cols-5 gap-1.5 pt-2 text-center text-[10px]">
              {prayers.filter(p => p.id !== 'sunrise').map(p => {
                const isNext = p.id === nextPrayer?.id;
                return (
                  <div
                    key={p.id}
                    className={`p-1.5 rounded-lg border ${
                      isNext
                        ? 'bg-[#C59B27]/25 border-[#C59B27] text-white font-bold'
                        : 'bg-black/20 border-white/5 text-[#A89882]'
                    }`}
                  >
                    <div className="font-amiri">{p.name}</div>
                    <div className="font-mono text-[9px] mt-0.5">{p.timeStr.split(' ')[0]}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Ayah of the Day Widget View */}
        {widgetType === 'ayah' && (
          <div>
            <div className="flex items-center justify-between border-b border-[#3E352B] pb-2.5 mb-3">
              <div className="flex items-center gap-1.5 text-xs text-[#E5C378] font-bold">
                <BookOpen className="w-4 h-4" />
                <span>آية اليوم والتدبر</span>
              </div>
              <span className="text-[10px] text-[#A89882] bg-white/5 px-2 py-0.5 rounded">
                {reflection.theme}
              </span>
            </div>

            <p className="font-quran text-base sm:text-lg text-white leading-relaxed my-2">
              « {reflection.ayahText} »
            </p>

            <p className="text-xs text-[#C7B7A1] leading-normal my-2">
              {reflection.reflection}
            </p>

            <div className="mt-3 pt-2 border-t border-[#3E352B] flex items-center justify-between text-[11px] text-[#E5C378]">
              <span className="font-amiri font-bold">سورة {reflection.surahName} : {reflection.ayahNumber}</span>
              <span className="text-[10px] text-[#A89882]">يعمل بدون إنترنت</span>
            </div>
          </div>
        )}

        {/* 3. Azkar Widget View */}
        {widgetType === 'azkar' && (
          <div>
            <div className="flex items-center justify-between border-b border-[#3E352B] pb-2.5 mb-3">
              <div className="flex items-center gap-1.5 text-xs text-[#E5C378] font-bold">
                <Moon className="w-4 h-4" />
                <span>{isMorning ? 'أذكار الصباح' : 'أذكار المساء'}</span>
              </div>
              <span className="text-[10px] text-[#A89882] font-mono">
                {isMorning ? '☀️ وقت الصباح' : '🌙 وقت المساء'}
              </span>
            </div>

            <div className="my-2 p-3 bg-black/30 rounded-xl border border-white/5">
              <p className="font-quran text-sm text-white leading-relaxed">
                {isMorning
                  ? '« أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ »'
                  : '« أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ »'}
              </p>
            </div>

            <div className="mt-3 pt-2 border-t border-[#3E352B] flex items-center justify-between text-xs text-[#E5C378]">
              <span className="text-[11px] text-[#A89882]">المداومة تورث الطمأنينة</span>
              <button
                onClick={onOpenFullApp}
                className="text-xs font-bold hover:underline"
              >
                تكملة الورد بالسبحة ←
              </button>
            </div>
          </div>
        )}

        {/* 4. Khatmah & Streak Widget View */}
        {widgetType === 'khatmah' && (
          <div>
            <div className="flex items-center justify-between border-b border-[#3E352B] pb-2.5 mb-3">
              <div className="flex items-center gap-1.5 text-xs text-[#E5C378] font-bold">
                <Flame className="w-4 h-4 text-amber-500 fill-current" />
                <span>سلسلة الأيام والختمة</span>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded">
                {analytics.currentStreak} يوم مستمر
              </span>
            </div>

            <div className="my-3">
              <div className="flex justify-between text-xs text-[#C7B7A1] mb-1">
                <span>تقدم الختمة:</span>
                <span className="font-mono font-bold text-white">
                  صفحة {khatmah.currentPage} من 604 ({Math.round((khatmah.currentPage / 604) * 100)}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-black/40 rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-l from-[#C59B27] to-[#E5C378] rounded-full"
                  style={{ width: `${Math.round((khatmah.currentPage / 604) * 100)}%` }}
                />
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-[#3E352B] flex items-center justify-between text-xs text-[#A89882]">
              <span>الهدف: {khatmah.targetPagesPerDay} صفحة يومياً</span>
              <button
                onClick={onOpenFullApp}
                className="text-xs font-bold text-[#E5C378] hover:underline"
              >
                متابعة القراءة ←
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Pinned Instructions */}
      <div className="w-full max-w-sm mt-3 p-3 bg-black/30 border border-white/10 rounded-2xl text-center text-[11px] text-[#A89882] space-y-1">
        <p className="text-[#E5C378] font-semibold">
          💡 لتثبيت هذا الودجيت على شاشة الهاتف الرئيسية:
        </p>
        <p>
          اضغط على زر المشاركة أو القائمة (⋮) ثم اختر «إضافة إلى الشاشة الرئيسية».
        </p>
        <p className="text-[10px] text-emerald-400">
          يعمل الودجيت تلقائياً وبدقة 100% بدون أي اتصال بالإنترنت.
        </p>
      </div>
    </div>
  );
};
