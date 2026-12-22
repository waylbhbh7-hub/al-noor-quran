import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Smartphone,
  Globe,
  Download,
  Share2,
  Check,
  CheckCircle2,
  Clock,
  BookOpen,
  Moon,
  Flame,
  ExternalLink,
  Info,
  Copy,
  Square,
  PlusSquare,
  RefreshCw,
} from 'lucide-react';
import { DAILY_REFLECTIONS } from '../data/dailyReflections';
import { calculatePrayerTimes, getHijriDate } from '../utils/prayerTimes';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { loadReadingAnalytics } from '../utils/analytics';
import { loadKhatmahPlan } from '../utils/khatmah';
import { triggerApkDownload } from '../utils/apkDownload';
import { CityLocation } from '../types';
import { useTheme } from '../context/ThemeContext';
import { usePWAInstall } from '../utils/usePWAInstall';
import {
  WidgetType,
  WallpaperTheme,
  WidgetImageFormat,
  WIDGET_META,
  WIDGET_LIST,
  renderWidgetImageBlob,
  downloadBlobSafely,
  shareWidgetImageBlob,
  getWidgetAbsoluteUrl,
} from '../utils/widgetGenerator';

interface DeviceWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWidgetStandalone: (type: WidgetType) => void;
}

const WIDGET_ICONS: Record<WidgetType, React.ComponentType<{ className?: string }>> = {
  prayer: Clock,
  ayah: BookOpen,
  azkar: Moon,
  khatmah: Flame,
};

function detectApkWebView(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.protocol === 'file:') return true;
  const ua = navigator.userAgent || '';
  return /;\s*wv\)/i.test(ua);
}

export const DeviceWidgetModal: React.FC<DeviceWidgetModalProps> = ({
  isOpen,
  onClose,
  onOpenWidgetStandalone,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const { isInstallable, install } = usePWAInstall();

  const isApk = useMemo(() => detectApkWebView(), []);

  const [selectedWidget, setSelectedWidget] = useState<WidgetType>('prayer');
  const [activeTab, setActiveTab] = useState<'mobile' | 'browser'>('mobile');
  const [wallpaperTheme, setWallpaperTheme] = useState<WallpaperTheme>('midnight');
  const [imageFormat, setImageFormat] = useState<WidgetImageFormat>('wallpaper');
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [generatedBlob, setGeneratedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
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

  const analytics = useMemo(() => loadReadingAnalytics(), [isOpen]);
  const khatmah = useMemo(() => loadKhatmahPlan(), [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentTime(new Date());
    setDownloadSuccess(null);
    setErrorMsg(null);
    setInstallFeedback(null);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    setGeneratedBlob(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setDownloadSuccess(null);
    setErrorMsg(null);
  }, [selectedWidget, wallpaperTheme, imageFormat]);

  if (!isOpen) return null;

  const prayers = calculatePrayerTimes(currentTime, city.latitude, city.longitude, city.timezone);
  const hijri = getHijriDate(currentTime);

  const nowMs = currentTime.getTime();
  const nextPrayer = prayers.find((p) => p.timestamp > nowMs) || prayers[0];

  const reflectionIndex = (() => {
    const start = new Date(currentTime.getFullYear(), 0, 0);
    const diff = currentTime.getTime() - start.getTime();
    return Math.floor(diff / 86400000) % DAILY_REFLECTIONS.length;
  })();
  const reflection = DAILY_REFLECTIONS[reflectionIndex] || DAILY_REFLECTIONS[0];

  const isMorning = currentTime.getHours() >= 4 && currentTime.getHours() < 15;
  const currentOption = WIDGET_META[selectedWidget];
  const widgetUrl = getWidgetAbsoluteUrl(selectedWidget);

  const getFilename = (fmt: WidgetImageFormat) =>
    fmt === 'wallpaper'
      ? `alnoor-lockscreen-${selectedWidget}.png`
      : `alnoor-widget-card-${selectedWidget}.png`;

  const generateCurrentBlob = async (fmt: WidgetImageFormat = imageFormat): Promise<Blob | null> => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const blob = await renderWidgetImageBlob({
        widgetType: selectedWidget,
        theme: wallpaperTheme,
        format: fmt,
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
        setErrorMsg('تعذر إنشاء الصورة على هذا الجهاز. حاول مرة أخرى.');
        return null;
      }
      if (fmt === imageFormat) {
        setGeneratedBlob(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
      return blob;
    } catch {
      setErrorMsg('حدث خطأ أثناء تجهيز صورة الودجيت.');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImage = async (fmt: WidgetImageFormat = imageFormat) => {
    const blob = fmt === imageFormat && generatedBlob ? generatedBlob : await generateCurrentBlob(fmt);
    if (!blob) return;

    const filename = getFilename(fmt);
    downloadBlobSafely(blob, filename);
    setDownloadSuccess(
      fmt === 'wallpaper'
        ? 'تم حفظ خلفية شاشة القفل (1080×2400). يمكنك تعيينها مباشرة من المعرض أو الضغط مطوّلاً على المعاينة.'
        : 'تم حفظ كارت الودجيت (1080×1080) في هاتفك.'
    );
  };

  const handleShareOrSave = async () => {
    const blob = generatedBlob || (await generateCurrentBlob(imageFormat));
    if (!blob) return;

    const filename = getFilename(imageFormat);
    const result = await shareWidgetImageBlob(blob, filename, currentOption.title);
    if (result === 'shared') {
      setDownloadSuccess('تم فتح قائمة المشاركة لحفظ الصورة مباشرة في معرض هاتفك.');
    } else if (result === 'unsupported') {
      downloadBlobSafely(blob, filename);
      setDownloadSuccess('تم حفظ الصورة مباشرة على جهازك.');
    }
  };

  const handleCopyWidgetUrl = async () => {
    try {
      await navigator.clipboard.writeText(widgetUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setErrorMsg('تعذر نسخ الرابط تلقائياً.');
    }
  };

  const handleDirectBrowserInstall = async () => {
    if (!isInstallable) {
      setInstallFeedback('افتح الودجيت المستقل بالزر بالأعلى، أو ثبّت التطبيق من متصفح Chrome/Edge على الهاتف ليظهر لك خيار التثبيت الفوري.');
      return;
    }
    const accepted = await install();
    setInstallFeedback(
      accepted
        ? 'تم تثبيت مصحف النور مع اختصارات الودجيت الأربعة مباشرة على جهازك.'
        : 'تم إلغاء نافذة التثبيت.'
    );
  };

  const canShareFiles =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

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
                ودجيت الموبايل والمتصفح
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                فصل كامل بين ودجيت الهاتف المباشر وودجيت المتصفح المستقل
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

        {/* Mode Toggle: Phone Widget vs Browser Widget */}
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
            onClick={() => setActiveTab('mobile')}
            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'mobile'
                ? isDarkSurface
                  ? 'bg-white/18 text-amber-200 border border-white/25 shadow-xs'
                  : 'bg-white text-[#8C6819] shadow-xs'
                : isDarkSurface
                  ? 'text-slate-300 hover:text-white'
                  : 'text-[#6B5E4C] hover:text-[#2E2820]'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>ويدجت للموبايل</span>
          </button>
          <button
            onClick={() => setActiveTab('browser')}
            className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'browser'
                ? isDarkSurface
                  ? 'bg-white/18 text-amber-200 border border-white/25 shadow-xs'
                  : 'bg-white text-[#8C6819] shadow-xs'
                : isDarkSurface
                  ? 'text-slate-300 hover:text-white'
                  : 'text-[#6B5E4C] hover:text-[#2E2820]'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>ويدجت للمتصفح</span>
          </button>
        </div>

        {/* Content */}
        <div className={`p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
          {/* Widget Selector */}
          <div>
            <label className={`text-xs font-bold block mb-2 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
              اختر الودجيت:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WIDGET_LIST.map((opt) => {
                const Icon = WIDGET_ICONS[opt.id];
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

          {/* TAB 1: Mobile Widget (Direct phone save / APK — NO browser 3-dots instructions!) */}
          {activeTab === 'mobile' && (
            <div className="space-y-3.5 pt-1">
              {/* Format Toggle */}
              <div>
                <label className={`text-xs font-bold block mb-1.5 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
                  الشكل المطلوب على الهاتف:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setImageFormat('wallpaper')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      imageFormat === 'wallpaper'
                        ? isDarkSurface
                          ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                          : 'border-[#8C6819] bg-[#F1E8D2] text-[#8C6819]'
                        : isDarkSurface
                          ? 'border-white/15 bg-white/5 text-slate-300'
                          : 'border-[#DFCFA8] bg-white text-[#5E5242]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>خلفية شاشة قفل (1080×2400)</span>
                  </button>
                  <button
                    onClick={() => setImageFormat('card')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      imageFormat === 'card'
                        ? isDarkSurface
                          ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                          : 'border-[#8C6819] bg-[#F1E8D2] text-[#8C6819]'
                        : isDarkSurface
                          ? 'border-white/15 bg-white/5 text-slate-300'
                          : 'border-[#DFCFA8] bg-white text-[#5E5242]'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>كارت ويدجت (1080×1080)</span>
                  </button>
                </div>
              </div>

              {/* Theme Picker */}
              <div>
                <label className={`text-xs font-bold block mb-1.5 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
                  طابع التصميم:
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

              {/* Direct Phone Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => handleDownloadImage(imageFormat)}
                  disabled={isGenerating}
                  className={`py-3 px-3 text-white text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                    themeMode === 'glass'
                      ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                      : 'bg-[#8C6819] hover:bg-[#725310]'
                  }`}
                >
                  {isGenerating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>
                    {isGenerating
                      ? 'جاري تجهيز الصورة...'
                      : imageFormat === 'wallpaper'
                        ? 'حفظ على الهاتف (خلفية)'
                        : 'حفظ على الهاتف (كارت)'}
                  </span>
                </button>

                <button
                  onClick={handleShareOrSave}
                  disabled={isGenerating}
                  className={`py-3 px-3 text-xs font-bold rounded-xl border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                    isDarkSurface
                      ? 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
                      : 'bg-white hover:bg-[#F4EEDF] border-[#D5C7AA] text-[#2E2820]'
                  }`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>{canShareFiles ? 'مشاركة / حفظ في المعرض' : 'معاينة الصورة'}</span>
                </button>
              </div>

              {!isApk && (
                <button
                  onClick={() => triggerApkDownload()}
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>تحميل تطبيق أندرويد مباشرة (APK v2.6.0)</span>
                </button>
              )}

              {previewUrl && (
                <div
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-2 ${
                    isDarkSurface ? 'bg-black/30 border-white/10' : 'bg-white border-[#E3D9C3]'
                  }`}
                >
                  <img
                    src={previewUrl}
                    alt={currentOption.title}
                    className={`rounded-xl shadow-lg border border-white/10 object-contain ${
                      imageFormat === 'wallpaper' ? 'max-h-72 w-auto' : 'max-h-60 w-auto'
                    }`}
                  />
                  <span className={`text-[10px] text-center ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                    اضغط مطوّلاً على الصورة لحفظها في المعرض أو تعيينها كخلفية شاشة القفل.
                  </span>
                </div>
              )}

              {errorMsg && (
                <div
                  className={`p-2.5 border rounded-lg text-xs text-center font-medium ${
                    isDarkSurface
                      ? 'bg-red-500/15 border-red-400/30 text-red-200'
                      : 'bg-red-50 border-red-300 text-red-800'
                  }`}
                >
                  {errorMsg}
                </div>
              )}

              {downloadSuccess && (
                <div
                  className={`p-2.5 border rounded-lg text-xs flex items-center justify-center gap-1.5 font-medium text-center ${
                    isDarkSurface
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-600'}`} />
                  <span>{downloadSuccess}</span>
                </div>
              )}

              {/* Honest technical note regarding native Android AppWidget */}
              <div
                className={`p-3 rounded-xl border text-[11px] flex items-start gap-2 leading-relaxed ${
                  isDarkSurface
                    ? 'bg-white/6 border-white/15 text-slate-300'
                    : 'bg-white border-[#E3D9C3] text-[#554737]'
                }`}
              >
                <Info className={`w-4 h-4 shrink-0 mt-0.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <span>
                  إنشاء صندوق ويدجت أندرويد أصلي ثابت فوق شاشة الموبايل يتطلب مكون <strong>AppWidgetProvider</strong> مبني عبر <strong>Android Studio / Android SDK</strong> (غير متوفر في بيئة بناء الويب الحالية). حالياً يمكنك حفظ الودجيت مباشرة كصورة/خلفية على الهاتف من هنا، أو استخدام <strong>«ويدجت للمتصفح»</strong>.
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: Browser Widget */}
          {activeTab === 'browser' && (
            <div className="space-y-3.5 pt-1">
              {/* Live Preview Box */}
              <div
                className={`p-4 text-white rounded-2xl border shadow-inner relative overflow-hidden ${
                  themeMode === 'glass'
                    ? 'glass-card-surface border-white/25'
                    : 'bg-[#2A231C] border-2 border-[#C59B27]/40'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-[#E5C378] mb-2 border-b border-white/10 pb-1.5">
                  <span className="font-bold">معاينة: {currentOption.shortName}</span>
                  <span className="text-[10px] text-emerald-300 font-medium">يعمل أوفلاين 100%</span>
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
                <Globe className="w-4 h-4" />
                <span>فتح الودجيت المستقل في المتصفح</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              {!isApk && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={handleDirectBrowserInstall}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isDarkSurface
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
                        : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    <PlusSquare className="w-3.5 h-3.5" />
                    <span>تثبيت فوري من المتصفح</span>
                  </button>

                  <button
                    onClick={handleCopyWidgetUrl}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isDarkSurface
                        ? 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                        : 'bg-white border-[#D5C7AA] text-[#2E2820] hover:bg-[#F4EEDF]'
                    }`}
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? 'تم نسخ الرابط!' : 'نسخ رابط الودجيت'}</span>
                  </button>
                </div>
              )}

              {installFeedback && (
                <div
                  className={`p-2.5 rounded-xl border text-[11px] leading-relaxed ${
                    isDarkSurface
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-100'
                      : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  {installFeedback}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
