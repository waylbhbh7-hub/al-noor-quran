import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Layers,
  Image as ImageIcon,
  Download,
  Share2,
  Check,
  CheckCircle2,
  Clock,
  BookOpen,
  Moon,
  Flame,
  ArrowRight,
  ExternalLink,
  Info
} from 'lucide-react';
import { DAILY_REFLECTIONS } from '../data/dailyReflections';
import { calculatePrayerTimes, getHijriDate } from '../utils/prayerTimes';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { loadReadingAnalytics } from '../utils/analytics';
import { loadKhatmahPlan } from '../utils/khatmah';
import { CityLocation } from '../types';
import { useTheme } from '../context/ThemeContext';

interface DeviceWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWidgetStandalone: (type: 'prayer' | 'ayah' | 'azkar' | 'khatmah') => void;
}

type WidgetType = 'prayer' | 'ayah' | 'azkar' | 'khatmah';
type WallpaperTheme = 'midnight' | 'emerald' | 'parchment' | 'obsidian';

export const DeviceWidgetModal: React.FC<DeviceWidgetModalProps> = ({
  isOpen,
  onClose,
  onOpenWidgetStandalone,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [selectedWidget, setSelectedWidget] = useState<WidgetType>('prayer');
  const [activeTab, setActiveTab] = useState<'homescreen' | 'wallpaper'>('homescreen');
  const [wallpaperTheme, setWallpaperTheme] = useState<WallpaperTheme>('midnight');
  const [isGeneratingWallpaper, setIsGeneratingWallpaper] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const [currentTime] = useState<Date>(new Date());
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

  if (!isOpen) return null;

  const prayers = calculatePrayerTimes(currentTime, city.latitude, city.longitude, city.timezone);
  const hijri = getHijriDate(currentTime);

  const nowMs = currentTime.getTime();
  let nextPrayer = prayers.find(p => p.timestamp > nowMs);
  if (!nextPrayer) nextPrayer = prayers[0];

  const reflectionIndex = (() => {
    const start = new Date(currentTime.getFullYear(), 0, 0);
    const diff = currentTime.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay) % DAILY_REFLECTIONS.length;
  })();
  const reflection = DAILY_REFLECTIONS[reflectionIndex] || DAILY_REFLECTIONS[0];

  const currentHour = currentTime.getHours();
  const isMorning = currentHour >= 4 && currentHour < 15;

  const WIDGET_OPTIONS = [
    {
      id: 'prayer' as WidgetType,
      title: 'ودجيت مواقيت الصلاة وساعة مصر',
      desc: 'يعرض الصلاة القادمة والعد التنازلي والمواقيت أوفلاين',
      icon: Clock,
      color: '#C59B27',
    },
    {
      id: 'ayah' as WidgetType,
      title: 'ودجيت آية اليوم والتدبر',
      desc: 'آية كريمة وتدبر يومي حنون يتجدد تلقائياً بدون إنترنت',
      icon: BookOpen,
      color: '#059669',
    },
    {
      id: 'azkar' as WidgetType,
      title: 'ودجيت أذكار الصباح والمساء',
      desc: 'تذكير ذكي يتكيف مع وقت الصباح والمساء مع الورد',
      icon: Moon,
      color: '#7C3AED',
    },
    {
      id: 'khatmah' as WidgetType,
      title: 'ودجيت الختمة وسلسلة الأيام (Streak)',
      desc: 'متابعة الورد القرآني ونسبة الختمة والأيام المتتالية',
      icon: Flame,
      color: '#D97706',
    },
  ];

  // Generate Phone Lock Screen Wallpaper (1080x2400) containing the selected widget
  const handleGenerateAndDownloadWallpaper = () => {
    setIsGeneratingWallpaper(true);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 2400; // Standard 9:20 smartphone screen resolution
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsGeneratingWallpaper(false);
      return;
    }

    // 1. Wallpaper Background Gradients
    const grad = ctx.createLinearGradient(0, 0, 1080, 2400);
    if (wallpaperTheme === 'midnight') {
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(0.5, '#1E293B');
      grad.addColorStop(1, '#020617');
    } else if (wallpaperTheme === 'emerald') {
      grad.addColorStop(0, '#064E3B');
      grad.addColorStop(0.5, '#042F2E');
      grad.addColorStop(1, '#022C22');
    } else if (wallpaperTheme === 'obsidian') {
      grad.addColorStop(0, '#18181B');
      grad.addColorStop(0.5, '#09090B');
      grad.addColorStop(1, '#000000');
    } else {
      grad.addColorStop(0, '#FAF6EE');
      grad.addColorStop(0.5, '#EFE3C9');
      grad.addColorStop(1, '#DEC79E');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 2400);

    const isLight = wallpaperTheme === 'parchment';
    const primaryTextColor = isLight ? '#24201D' : '#FFFFFF';
    const accentColor = isLight ? '#8C6819' : '#F59E0B';
    const cardBgColor = isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(0, 0, 0, 0.45)';
    const cardBorderColor = isLight ? '#D5C7AA' : 'rgba(255, 255, 255, 0.15)';

    // 2. Lock Screen Clock Position (Top portion)
    const timeStr = currentTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    ctx.textAlign = 'center';
    ctx.font = 'bold 150px "Amiri", sans-serif';
    ctx.fillStyle = primaryTextColor;
    ctx.fillText(timeStr, 540, 520);

    // Hijri & Gregorian Date
    ctx.font = 'bold 42px "Amiri", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText(`${hijri.formatted} · ${city.name}`, 540, 600);

    // 3. Middle Embedded Widget Card Box
    const cardX = 90;
    const cardY = 850;
    const cardW = 900;
    const cardH = 800;
    const radius = 48;

    // Rounded Card
    ctx.fillStyle = cardBgColor;
    ctx.strokeStyle = cardBorderColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, radius);
    ctx.fill();
    ctx.stroke();

    // Widget Inner Content
    if (selectedWidget === 'prayer') {
      ctx.font = 'bold 44px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText('مواقيت الصلاة - الهيئة المصرية للمساحة', 540, cardY + 90);

      ctx.font = 'bold 64px "Amiri", serif';
      ctx.fillStyle = primaryTextColor;
      ctx.fillText(`الصلاة القادمة: صلاة ${nextPrayer?.name}`, 540, cardY + 220);

      ctx.font = 'bold 50px monospace';
      ctx.fillStyle = accentColor;
      ctx.fillText(`في تمام ${nextPrayer?.timeStr}`, 540, cardY + 310);

      // Grid of prayers
      const displayPrayers = prayers.filter(p => p.id !== 'sunrise');
      const startX = 140;
      const stepX = 160;
      for (let i = 0; i < displayPrayers.length; i++) {
        const p = displayPrayers[i];
        const isNext = p.id === nextPrayer?.id;
        const px = startX + (i * stepX);

        ctx.font = isNext ? 'bold 36px "Amiri"' : '32px "Amiri"';
        ctx.fillStyle = isNext ? accentColor : (isLight ? '#5A4F40' : '#A69784');
        ctx.fillText(p.name, px + 50, cardY + 480);

        ctx.font = isNext ? 'bold 34px monospace' : '30px monospace';
        ctx.fillText(p.timeStr.split(' ')[0], px + 50, cardY + 540);
      }

      ctx.font = '32px "Amiri"';
      ctx.fillStyle = isLight ? '#7A6C58' : '#94A3B8';
      ctx.fillText('﴿ إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا ﴾', 540, cardY + 700);
    } else if (selectedWidget === 'ayah') {
      ctx.font = 'bold 44px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText('آية اليوم وتدبرها الحنون', 540, cardY + 90);

      // Ayah Text wrapped
      ctx.font = 'bold 50px "Amiri Quran", "Amiri", serif';
      ctx.fillStyle = primaryTextColor;
      ctx.direction = 'rtl';

      const words = reflection.ayahText.split(' ');
      let line = '';
      const lines: string[] = [];
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        if (ctx.measureText(testLine).width > 760 && n > 0) {
          lines.push(line);
          line = words[n] + ' ';
        } else {
          line = testLine;
        }
      }
      lines.push(line);

      let textY = cardY + 230;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(`« ${lines[i]} »`, 540, textY + (i * 75));
      }

      const refY = textY + (lines.length * 75) + 60;
      ctx.font = 'bold 38px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText(`سورة ${reflection.surahName} · آية ${reflection.ayahNumber}`, 540, refY);

      ctx.font = '34px "Amiri", serif';
      ctx.fillStyle = isLight ? '#5A4F40' : '#CBD5E1';
      ctx.fillText(reflection.reflection, 540, refY + 80);
    } else if (selectedWidget === 'azkar') {
      ctx.font = 'bold 44px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText(isMorning ? 'أذكار الصباح المباركة' : 'أذكار المساء المباركة', 540, cardY + 100);

      ctx.font = 'bold 46px "Amiri Quran", "Amiri", serif';
      ctx.fillStyle = primaryTextColor;
      ctx.direction = 'rtl';
      const dhikrText = isMorning
        ? 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ'
        : 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ';
      ctx.fillText(`« ${dhikrText} »`, 540, cardY + 340);

      ctx.font = '36px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText('« أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ »', 540, cardY + 540);
    } else {
      ctx.font = 'bold 44px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText('خطة الختمة وسلسلة الأيام', 540, cardY + 100);

      ctx.font = 'bold 80px monospace';
      ctx.fillStyle = primaryTextColor;
      ctx.fillText(`${analytics.currentStreak} يوماً مستمراً`, 540, cardY + 280);

      ctx.font = 'bold 44px "Amiri", serif';
      ctx.fillStyle = accentColor;
      ctx.fillText(`وردك اليومي: ${khatmah.targetPagesPerDay} صفحات · الصفحة الحالية: ${khatmah.currentPage}`, 540, cardY + 420);
    }

    // 4. Bottom App Footer on Wallpaper
    ctx.font = '32px sans-serif';
    ctx.fillStyle = isLight ? '#8C7A65' : '#64748B';
    ctx.fillText('منصة النور والفرقان · يعمل بدون إنترنت', 540, 2250);

    canvas.toBlob((blob) => {
      if (!blob) {
        setIsGeneratingWallpaper(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alnoor-lockscreen-widget-${selectedWidget}.png`;
      a.click();
      URL.revokeObjectURL(url);
      setIsGeneratingWallpaper(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3500);
    }, 'image/png');
  };

  const currentOption = WIDGET_OPTIONS.find(o => o.id === selectedWidget) || WIDGET_OPTIONS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 text-right"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border transition-all ${
          isGlassActive
            ? 'ios-glass-sheet'
            : isDarkSurface
              ? 'bg-[#1C1C22] border-zinc-700 text-slate-100'
              : 'bg-[#FAF7F2] border-[#D5C7AA] text-[#2E2820]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`px-5 py-3.5 flex items-center justify-between border-b ${
            themeMode === 'glass'
              ? 'bg-white/[0.06] border-white/15'
              : isDarkSurface
                ? 'bg-white/[0.04] border-zinc-800'
                : isGlassActive
                  ? 'bg-white/45 border-[#E3D9C3]/80'
                  : 'bg-[#F4EEDF] border-[#E3D9C3]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isDarkSurface
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : 'bg-[#EADBBB] text-[#8C6819]'
              }`}
            >
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                ودجيت شاشة الهاتف الرئيسية والخلفية
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                تثبيت الودجيت على شاشة الهاتف أو كخلفية بدون إنترنت
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full cursor-pointer transition-colors ${
              isDarkSurface
                ? 'text-slate-300 hover:text-white hover:bg-white/10'
                : 'text-[#786C5A] hover:text-[#2E2820] hover:bg-[#EBE2CF]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle: Home Screen Pin vs Wallpaper Generator */}
        <div
          className={`p-1.5 flex items-center border-b text-xs gap-1 ${
            themeMode === 'glass'
              ? 'bg-white/[0.04] border-white/15'
              : isDarkSurface
                ? 'bg-zinc-900/70 border-zinc-800'
                : isGlassActive
                  ? 'bg-white/30 border-[#DFCFA8]/70'
                  : 'bg-[#EBE2CF]/70 border-[#DFCFA8]'
          }`}
        >
          <button
            onClick={() => setActiveTab('homescreen')}
            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'homescreen'
                ? isDarkSurface
                  ? 'bg-white/18 text-amber-200 border border-white/25 shadow-xs'
                  : 'bg-white text-[#8C6819] shadow-xs'
                : isDarkSurface
                  ? 'text-slate-300 hover:text-white'
                  : 'text-[#6B5E4C] hover:text-[#2E2820]'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>تثبيت الودجيت على شاشة الهاتف</span>
          </button>
          <button
            onClick={() => setActiveTab('wallpaper')}
            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'wallpaper'
                ? isDarkSurface
                  ? 'bg-white/18 text-amber-200 border border-white/25 shadow-xs'
                  : 'bg-white text-[#8C6819] shadow-xs'
                : isDarkSurface
                  ? 'text-slate-300 hover:text-white'
                  : 'text-[#6B5E4C] hover:text-[#2E2820]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>ودجيت كخلفية شاشة قفل الموبايل</span>
          </button>
        </div>

        {/* Content */}
        <div className={`p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
          {/* Widget Selection Grid */}
          <div>
            <label className={`text-xs font-bold block mb-2 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
              اختر الودجيت المطلوب:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WIDGET_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const isSelected = selectedWidget === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedWidget(opt.id)}
                    className={`p-3 rounded-xl border text-right transition-all cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? isDarkSurface
                          ? 'border-amber-300/60 bg-amber-400/18 ring-2 ring-amber-300/20'
                          : 'border-[#8C6819] bg-[#F1E8D2] shadow-2xs ring-2 ring-[#8C6819]/20'
                        : isDarkSurface
                          ? 'border-white/15 bg-white/8 hover:bg-white/12'
                          : 'border-[#DFCFA8] bg-white hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: opt.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className={`font-bold text-xs ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                        {opt.title}
                      </h4>
                      <p className={`text-[10px] mt-0.5 leading-normal ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                        {opt.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: Pin to Mobile Home Screen */}
          {activeTab === 'homescreen' && (
            <div className="space-y-4 pt-1">
              {/* Preview Box */}
              <div
                className={`p-4 text-white rounded-2xl border shadow-inner relative overflow-hidden ${
                  themeMode === 'glass'
                    ? 'glass-card-surface border-white/25'
                    : 'bg-[#2A231C] border-2 border-[#C59B27]/40'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-[#E5C378] mb-2 border-b border-white/10 pb-1.5">
                  <span className="font-bold">معاينة شكل الودجيت على الهاتف ({currentOption.title.split(' ')[1] || 'الودجيت'}):</span>
                  <span className="text-[10px] text-emerald-300 font-medium">جاهز للعمل أوفلاين 100%</span>
                </div>

                {selectedWidget === 'prayer' && (
                  <div className="text-center py-2">
                    <span className="text-xs text-[#C7B7A1]">الصلاة القادمة ({city.name})</span>
                    <h3 className="text-2xl font-bold font-amiri text-white my-1">
                      صلاة {nextPrayer?.name}
                    </h3>
                    <div className="font-mono text-xs text-[#E5C378] font-bold bg-[#C59B27]/20 px-3 py-1 rounded-full inline-block border border-[#C59B27]/30">
                      الساعة: {nextPrayer?.timeStr}
                    </div>
                  </div>
                )}

                {selectedWidget === 'ayah' && (
                  <div className="text-center py-2">
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-[#E5C378]">
                      {reflection.theme}
                    </span>
                    <p className="font-quran text-base sm:text-lg my-1.5 leading-relaxed">
                      « {reflection.ayahText} »
                    </p>
                    <span className="text-xs text-[#C7B7A1] font-amiri">
                      سورة {reflection.surahName} · آية {reflection.ayahNumber}
                    </span>
                  </div>
                )}

                {selectedWidget === 'azkar' && (
                  <div className="text-center py-2">
                    <span className="text-xs text-[#E5C378] font-bold">
                      {isMorning ? 'ورد أذكار الصباح ☀️' : 'ورد أذكار المساء 🌙'}
                    </span>
                    <p className="font-quran text-sm my-1.5 leading-relaxed">
                      « {isMorning ? 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ' : 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ'} »
                    </p>
                  </div>
                )}

                {selectedWidget === 'khatmah' && (
                  <div className="text-center py-2">
                    <span className="text-xs text-amber-400 font-bold">
                      🔥 {analytics.currentStreak} يوماً مستمراً
                    </span>
                    <div className="text-sm font-bold my-1">
                      صفحة {khatmah.currentPage} من 604 ({Math.round((khatmah.currentPage / 604) * 100)}%)
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button: Open Standalone Widget Mode */}
              <button
                onClick={() => {
                  onClose();
                  onOpenWidgetStandalone(selectedWidget);
                }}
                className={`w-full py-3 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  themeMode === 'glass'
                    ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                    : 'bg-[#8C6819] hover:bg-[#725310]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>فتح وضع الودجيت المصغر وتثبيته على شاشة الهاتف</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              {/* Step by Step Device Pin Instructions */}
              <div
                className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                  isDarkSurface
                    ? 'bg-white/8 border-white/15'
                    : 'bg-white border-[#E3D9C3]'
                }`}
              >
                <h5 className={`font-bold flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                  <Info className="w-3.5 h-3.5" />
                  <span>خطوات تثبيت الودجيت على الشاشة الرئيسية للجهاز:</span>
                </h5>

                <div className={`space-y-1.5 text-[11px] pr-2 ${isDarkSurface ? 'text-slate-300' : 'text-[#554737]'}`}>
                  <p>
                    <span className={`font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>📱 في هواتف أندرويد (Chrome):</span> بعد فتح وضع الودجيت، اضغط على زر القائمة <span className="font-mono font-bold">(⋮)</span> بالأعلى واختر <span className={`font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>«إضافة إلى الشاشة الرئيسية»</span>.
                  </p>
                  <p>
                    <span className={`font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>🍏 في هواتف آيفون (Safari):</span> اضغط على زر المشاركة <span className="font-bold">(Square with arrow)</span> ثم اختر <span className={`font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>«إضافة إلى الصفحة الرئيسية»</span>.
                  </p>
                  <p className={`text-[10px] font-semibold pt-1 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-700'}`}>
                    ✅ بمجرد التثبيت، سيعمل الودجيت كأيقونة مصغرة مستقلة في خلفية هاتفك بدون أي حاجة للإنترنت.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Device Wallpaper Widget Generator */}
          {activeTab === 'wallpaper' && (
            <div className="space-y-4 pt-1">
              <div>
                <label className={`text-xs font-bold block mb-1.5 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
                  اختر طابع خلفية الهاتف:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => setWallpaperTheme('midnight')}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer text-xs font-medium ${
                      wallpaperTheme === 'midnight'
                        ? 'border-[#8C6819] bg-[#1E293B] text-white font-bold ring-2 ring-[#8C6819]/40'
                        : 'border-[#334155] bg-[#0F172A] text-slate-300'
                    }`}
                  >
                    كحلي ملكي
                  </button>
                  <button
                    onClick={() => setWallpaperTheme('emerald')}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer text-xs font-medium ${
                      wallpaperTheme === 'emerald'
                        ? 'border-[#8C6819] bg-[#064E3B] text-white font-bold ring-2 ring-[#8C6819]/40'
                        : 'border-[#065F46] bg-[#022C22] text-emerald-200'
                    }`}
                  >
                    زمرد أندلسي
                  </button>
                  <button
                    onClick={() => setWallpaperTheme('obsidian')}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer text-xs font-medium ${
                      wallpaperTheme === 'obsidian'
                        ? 'border-[#8C6819] bg-[#18181B] text-white font-bold ring-2 ring-[#8C6819]/40'
                        : 'border-[#27272A] bg-[#09090B] text-zinc-300'
                    }`}
                  >
                    عقيق أسود
                  </button>
                  <button
                    onClick={() => setWallpaperTheme('parchment')}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer text-xs font-medium ${
                      wallpaperTheme === 'parchment'
                        ? 'border-[#8C6819] bg-[#F1E8D2] text-[#8C6819] font-bold ring-2 ring-[#8C6819]/40'
                        : 'border-[#DFCFA8] bg-white text-[#5E5242]'
                    }`}
                  >
                    مخطوطة ذهبية
                  </button>
                </div>
              </div>

              {/* Generate & Download Wallpaper Button */}
              <button
                onClick={handleGenerateAndDownloadWallpaper}
                disabled={isGeneratingWallpaper}
                className={`w-full py-3 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  themeMode === 'glass'
                    ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                    : 'bg-[#8C6819] hover:bg-[#725310]'
                }`}
              >
                <Download className="w-4 h-4" />
                <span>
                  {isGeneratingWallpaper ? 'جاري توليد الخلفية بدقة 1080x2400...' : 'تحميل صورة الخلفية المدمجة بالودجيت للهاتف'}
                </span>
              </button>

              {downloadSuccess && (
                <div
                  className={`p-2.5 border rounded-lg text-xs flex items-center justify-center gap-1.5 font-medium ${
                    isDarkSurface
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-600'}`} />
                  <span>تم تحميل الخلفية بنجاح! يمكنك الآن تعيينها كخلفية لشاشة القفل في هاتفك.</span>
                </div>
              )}

              <p className={`text-[11px] text-center ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                يتم توليد خلفية هاتف كاملة بدقة فائقة مدمج بها الودجيت والساعة وتعمل كخلفية شاشة قفل أو شاشة رئيسية بدون نت.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
