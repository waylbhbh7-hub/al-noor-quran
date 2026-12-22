import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Flame,
  Moon,
  Clock,
  ExternalLink,
  Download,
  PlusSquare,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { DAILY_REFLECTIONS } from '../data/dailyReflections';
import { calculatePrayerTimes, getHijriDate } from '../utils/prayerTimes';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { loadReadingAnalytics } from '../utils/analytics';
import { loadKhatmahPlan } from '../utils/khatmah';
import { CityLocation } from '../types';
import { useTheme } from '../context/ThemeContext';
import { usePWAInstall } from '../utils/usePWAInstall';
import {
  WidgetType,
  WIDGET_LIST,
  WIDGET_META,
  applyWidgetManifest,
  renderWidgetImageBlob,
  downloadBlobSafely,
  shareWidgetImageBlob,
} from '../utils/widgetGenerator';

interface StandaloneWidgetViewProps {
  widgetType: WidgetType;
  onSwitchWidget?: (type: WidgetType) => void;
  onOpenFullApp: () => void;
}

const TAB_ICONS: Record<WidgetType, React.ComponentType<{ className?: string }>> = {
  prayer: Clock,
  ayah: BookOpen,
  azkar: Moon,
  khatmah: Flame,
};

export const StandaloneWidgetView: React.FC<StandaloneWidgetViewProps> = ({
  widgetType,
  onSwitchWidget,
  onOpenFullApp,
}) => {
  const { themeMode } = useTheme();
  const { isInstallable, isIOS, install } = usePWAInstall();
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isSavingCard, setIsSavingCard] = useState(false);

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

  // Swap manifest dynamically so "Add to Home Screen" pins THIS widget (?widget=<type>) instead of "/"
  useEffect(() => {
    return applyWidgetManifest(widgetType);
  }, [widgetType]);

  const prayers = calculatePrayerTimes(currentTime, city.latitude, city.longitude, city.timezone);
  const hijri = getHijriDate(currentTime);

  const nowMs = currentTime.getTime();
  const nextPrayer = prayers.find((p) => p.timestamp > nowMs) || prayers[0];

  let diffMs = (nextPrayer?.timestamp ?? 0) - nowMs;
  if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000;

  const hoursRemaining = Math.floor(diffMs / (1000 * 60 * 60));
  const minutesRemaining = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const secondsRemaining = Math.floor((diffMs % (1000 * 60)) / 1000);

  const reflectionIndex = (() => {
    const start = new Date(currentTime.getFullYear(), 0, 0);
    const diff = currentTime.getTime() - start.getTime();
    return Math.floor(diff / 86400000) % DAILY_REFLECTIONS.length;
  })();
  const reflection = DAILY_REFLECTIONS[reflectionIndex] || DAILY_REFLECTIONS[0];

  const isMorning = currentTime.getHours() >= 4 && currentTime.getHours() < 15;
  const meta = WIDGET_META[widgetType];

  const handlePinShortcut = async () => {
    setActionMessage(null);
    if (isInstallable) {
      const ok = await install();
      setActionMessage(
        ok
          ? `تم تثبيت اختصار «${meta.shortName}» على شاشة هاتفك.`
          : 'يمكنك تثبيته يدوياً من قائمة المتصفح (⋮) → «إضافة إلى الشاشة الرئيسية».'
      );
      return;
    }
    if (isIOS) {
      setActionMessage(
        'على آيفون: اضغط زر المشاركة في أسفل Safari ثم اختر «إضافة إلى الصفحة الرئيسية» لتثبيت هذا الودجيت مباشرة.'
      );
      return;
    }
    setActionMessage(
      `من قائمة المتصفح (⋮) بالأعلى اختر «إضافة إلى الشاشة الرئيسية» ليتم تثبيت «${meta.shortName}» كاختصار مستقل يفتح هذا الودجيت مباشرة.`
    );
  };

  const handleSaveCard = async (tryShare = false) => {
    setIsSavingCard(true);
    setActionMessage(null);
    try {
      const blob = await renderWidgetImageBlob({
        widgetType,
        theme: 'midnight',
        format: 'card',
        currentTime,
        hijri,
        city,
        prayers,
        nextPrayer,
        reflection,
        isMorning,
        currentStreak: analytics.currentStreak,
        khatmah,
      });
      if (!blob) {
        setActionMessage('تعذر إنشاء صورة الودجيت على هذا المتصفح.');
        return;
      }
      const filename = `alnoor-widget-${widgetType}.png`;
      if (tryShare) {
        const res = await shareWidgetImageBlob(blob, filename, meta.title);
        if (res === 'shared') {
          setActionMessage('تمت مشاركة صورة الودجيت لحفظها في المعرض.');
          return;
        }
        if (res === 'cancelled') return;
      }
      downloadBlobSafely(blob, filename);
      setActionMessage('تم بدء حفظ صورة الودجيت (PNG) على جهازك.');
    } finally {
      setIsSavingCard(false);
    }
  };

  return (
    <div
      className={`min-h-screen text-[#FAF7F2] p-4 flex flex-col items-center justify-center font-sans select-none ${
        themeMode === 'glass' ? 'glass-wallpaper-mesh' : 'bg-[#1A1816]'
      }`}
    >
      {/* Top Standalone Bar */}
      <div className="w-full max-w-sm flex items-center justify-between text-xs text-[#C7B7A1] mb-2.5 px-1">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{meta.shortName} · أوفلاين</span>
        </span>
        <button
          onClick={onOpenFullApp}
          className="flex items-center gap-1 text-[#E5C378] hover:underline font-bold cursor-pointer"
        >
          <span>فتح التطبيق كاملاً</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* Quick Widget Switcher */}
      {onSwitchWidget && (
        <div className="w-full max-w-sm grid grid-cols-4 gap-1.5 mb-3">
          {WIDGET_LIST.map((item) => {
            const Icon = TAB_ICONS[item.id];
            const active = item.id === widgetType;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActionMessage(null);
                  onSwitchWidget(item.id);
                }}
                className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C59B27]/25 border-[#E5C378]/60 text-white'
                    : 'bg-black/25 border-white/10 text-[#B5A591] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate max-w-full">{item.shortName.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Widget Container */}
      <div
        className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl relative overflow-hidden text-right border ${
          themeMode === 'glass'
            ? 'glass-card-surface border-white/25'
            : 'bg-gradient-to-br from-[#29231D] to-[#1E1A16] border-2 border-[#C59B27]/40'
        }`}
      >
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

            <div className="grid grid-cols-5 gap-1.5 pt-2 text-center text-[10px]">
              {prayers
                .filter((p) => p.id !== 'sunrise')
                .map((p) => {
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
              <span className="font-amiri font-bold">
                سورة {reflection.surahName} : {reflection.ayahNumber}
              </span>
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
              <button onClick={onOpenFullApp} className="text-xs font-bold hover:underline cursor-pointer">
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
              <button onClick={onOpenFullApp} className="text-xs font-bold text-[#E5C378] hover:underline cursor-pointer">
                متابعة القراءة ←
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Direct Widget Actions */}
      <div className="w-full max-w-sm mt-3 space-y-2">
        {typeof window !== 'undefined' &&
          window.location.protocol !== 'file:' &&
          !/;\s*wv\)/i.test(navigator.userAgent || '') &&
          isInstallable && (
            <button
              onClick={handlePinShortcut}
              className="w-full py-2.5 rounded-xl bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <PlusSquare className="w-4 h-4" />
              <span>تثبيت اختصار «{meta.shortName}» الآن</span>
            </button>
          )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleSaveCard(false)}
            disabled={isSavingCard}
            className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isSavingCard ? 'جاري الحفظ...' : 'حفظ صورة الكارت'}</span>
          </button>
          <button
            onClick={() => handleSaveCard(true)}
            disabled={isSavingCard}
            className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>مشاركة / للمعرض</span>
          </button>
        </div>

        <button
          onClick={onOpenFullApp}
          className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#E5C378] text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>الرجوع للتطبيق الكامل</span>
        </button>

        {actionMessage && (
          <div className="p-2.5 bg-emerald-500/15 border border-emerald-400/30 rounded-xl text-[11px] text-emerald-200 flex items-start gap-1.5 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
            <span>{actionMessage}</span>
          </div>
        )}
      </div>

      {/* Browser-only note (hidden inside APK WebView) */}
      {typeof window !== 'undefined' &&
        window.location.protocol !== 'file:' &&
        !/;\s*wv\)/i.test(navigator.userAgent || '') && (
          <div className="w-full max-w-sm mt-2.5 p-3 bg-black/30 border border-white/10 rounded-2xl text-center text-[11px] text-[#A89882] space-y-1">
            <p className="text-[#E5C378] font-semibold">
              وضع ويدجت المتصفح · «{meta.shortName}»
            </p>
            <p>
              {isIOS
                ? 'لإضافة هذا الودجيت على آيفون، اضغط زر المشاركة في Safari واختر «إضافة إلى الصفحة الرئيسية».'
                : 'هذا الودجيت مهيأ للعمل كمستقل في المتصفح ويمكن حفظه كصورة أو استخدامه مباشرة بدون نت.'}
            </p>
          </div>
        )}
    </div>
  );
};
