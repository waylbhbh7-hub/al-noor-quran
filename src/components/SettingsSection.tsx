import React, { useState } from 'react';
import {
  Globe,
  Palette,
  Type,
  Volume2,
  ShieldCheck,
  Check,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  Smartphone,
  ChevronRight,
  Copy,
  CheckCheck,
  Building,
  HardDrive,
  Download,
  Sparkles,
  Layers,
  Moon,
  Sun,
} from 'lucide-react';
import { AppLanguage, QuranFont } from '../types';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { RECITERS } from '../data/reciters';
import { PWAInstallButton } from './PWAInstallButton';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { APK_FILENAME, APK_STATIC_PATH, APK_VERSION, triggerApkDownload } from '../utils/apkDownload';

interface SettingsSectionProps {
  currentLanguage?: AppLanguage;
  onLanguageChange?: (lang: AppLanguage) => void;
  onOpenWidgetModal?: () => void;
  onOpenOfflineManager?: () => void;
  onOpenApkModal?: () => void;
  onOpenControlCenter?: () => void;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  onLanguageChange,
  onOpenWidgetModal,
  onOpenOfflineManager,
  onOpenApkModal,
  onOpenControlCenter,
}) => {
  const {
    themeMode,
    setThemeMode,
    glassMenus,
    setGlassMenus,
    quranFont,
    setQuranFont,
    fontSize,
    setFontSize,
    isDarkSurface,
  } = useTheme();
  const { language, setLanguage, t, isRTL } = useLanguage();

  const [selectedReciter, setSelectedReciter] = useState<string>(() => {
    const saved = localStorage.getItem('alnoor_default_reciter');
    return saved || 'ar.alafasy';
  });

  const [selectedGovId, setSelectedGovId] = useState<string>(() => {
    const saved = localStorage.getItem('alnoor_selected_governorate');
    return saved || 'cairo';
  });

  const [hapticEnabled, setHapticEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('alnoor_haptic_feedback');
    return saved !== null ? saved === 'true' : true;
  });

  const [dailyNotification, setDailyNotification] = useState<boolean>(() => {
    const saved = localStorage.getItem('alnoor_daily_reminder');
    if (saved !== 'true') return false;
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    return Notification.permission === 'granted';
  });
  const [notificationStatusMsg, setNotificationStatusMsg] = useState<string | null>(null);
  const [notificationError, setNotificationError] = useState<boolean>(false);

  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [cacheClearSuccess, setCacheClearSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSelectLanguage = (lang: AppLanguage) => {
    setLanguage(lang);
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
  };

  const handleReciterChange = (id: string) => {
    setSelectedReciter(id);
    localStorage.setItem('alnoor_default_reciter', id);
  };

  const handleGovChange = (govId: string) => {
    setSelectedGovId(govId);
    localStorage.setItem('alnoor_selected_governorate', govId);
  };

  const toggleHaptic = () => {
    const next = !hapticEnabled;
    setHapticEnabled(next);
    localStorage.setItem('alnoor_haptic_feedback', String(next));
    if (next && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const toggleDailyNotification = async () => {
    setNotificationStatusMsg(null);
    setNotificationError(false);

    if (dailyNotification) {
      setDailyNotification(false);
      localStorage.setItem('alnoor_daily_reminder', 'false');
      setNotificationStatusMsg(
        language === 'en' ? 'Daily reminders turned off.' : 'تم إيقاف التنبيهات اليومية.'
      );
      setTimeout(() => setNotificationStatusMsg(null), 3500);
      return;
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setDailyNotification(false);
      localStorage.setItem('alnoor_daily_reminder', 'false');
      setNotificationError(true);
      setNotificationStatusMsg(
        language === 'en'
          ? 'This browser does not support notifications.'
          : 'هذا المتصفح لا يدعم إشعارات النظام المباشرة.'
      );
      return;
    }

    if (Notification.permission === 'denied') {
      setDailyNotification(false);
      localStorage.setItem('alnoor_daily_reminder', 'false');
      setNotificationError(true);
      setNotificationStatusMsg(
        language === 'en'
          ? 'Notifications are blocked. Please allow them in browser settings.'
          : 'إذن الإشعارات مرفوض حالياً. يرجى السماح بها من إعدادات المتصفح ثم المحاولة مجدداً.'
      );
      return;
    }

    try {
      const permission =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();

      if (permission === 'granted') {
        setDailyNotification(true);
        localStorage.setItem('alnoor_daily_reminder', 'true');
        setNotificationStatusMsg(
          language === 'en'
            ? 'Daily reminders enabled!'
            : 'تم تفعيل التنبيهات اليومية ومنح إذن الإشعارات بنجاح!'
        );
        try {
          new Notification('تطبيق النور والفرقان', {
            body:
              language === 'en'
                ? 'Daily Quran and Dhikr reminders are now active.'
                : 'تم تفعيل التذكير اليومي بالورد والأذكار بنجاح.',
            icon: '/pwa-192x192.png',
          });
        } catch {
          // Some embedded browsers block constructor notification even after grant
        }
      } else {
        setDailyNotification(false);
        localStorage.setItem('alnoor_daily_reminder', 'false');
        setNotificationError(true);
        setNotificationStatusMsg(
          language === 'en'
            ? 'Notification permission was not granted.'
            : 'لم يتم منح إذن الإشعارات، لذلك لم يتم تفعيل التنبيه.'
        );
      }
    } catch {
      setDailyNotification(false);
      localStorage.setItem('alnoor_daily_reminder', 'false');
      setNotificationError(true);
      setNotificationStatusMsg(
        language === 'en'
          ? 'Could not request notification permission.'
          : 'تعذّر طلب إذن الإشعارات من المتصفح.'
      );
    }
    setTimeout(() => setNotificationStatusMsg(null), 4500);
  };

  const handleClearCache = async () => {
    try {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      setCacheClearSuccess(true);
      setTimeout(() => setCacheClearSuccess(false), 3000);
    } catch (e) {
      console.error('Error clearing cache', e);
    }
  };

  const handleResetCounters = () => {
    if (window.confirm('هل أنت متأكد من تصفير عدادات الأذكار والسبحة؟')) {
      localStorage.removeItem('alnoor_azkar_counts');
      localStorage.removeItem('alnoor_tasbeeh_count');
      localStorage.removeItem('alnoor_tasbeeh_total');
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
    }
  };

  const handleCopyText = (text: string, key: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedLink(key);
      setTimeout(() => setCopiedLink(null), 2500);
    }
  };

  const sectionCardClass =
    themeMode === 'glass'
      ? 'themed-card border rounded-2xl p-6 sm:p-7 mb-6'
      : isDarkSurface
        ? 'bg-[#1C1C22] border border-zinc-800 rounded-2xl p-6 sm:p-7 mb-6 shadow-sm'
        : themeMode === 'white'
          ? 'bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 mb-6 shadow-xs'
          : 'bg-[#FAF7F2] border border-[#E5DAC4] rounded-2xl p-6 sm:p-7 mb-6 shadow-xs';

  const subCardClass =
    themeMode === 'glass'
      ? 'themed-subcard border rounded-xl'
      : isDarkSurface
        ? 'bg-[#24242B] border border-zinc-700/80 rounded-xl'
        : 'bg-white border border-[#E3D7C1] rounded-xl';

  const inputClass =
    themeMode === 'glass'
      ? 'themed-input w-full p-2.5 rounded-xl border text-xs font-medium focus:outline-hidden'
      : isDarkSurface
        ? 'w-full p-2.5 rounded-xl border border-zinc-700 bg-[#24242B] text-slate-100 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-400/50'
        : 'w-full p-2.5 rounded-xl border border-[#D5C7AA] bg-white text-xs font-medium text-[#2A241C] focus:outline-hidden focus:ring-2 focus:ring-[#8C6819]';

  return (
    <div className={`max-w-4xl mx-auto px-3 sm:px-6 py-6 pb-24 ${isRTL ? 'text-right' : 'text-left'}`}>
      {/* Header Banner */}
      <div
        className={`rounded-2xl p-6 sm:p-8 shadow-xl mb-8 border relative overflow-hidden ${
          themeMode === 'glass'
            ? 'glass-card-surface text-white border-white/25'
            : 'bg-gradient-to-r from-[#2F271D] via-[#3B3227] to-[#251E16] text-[#FAF6EE] border-[#4E4233]'
        }`}
      >
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-[#C59B27]/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#C59B27]/25 text-[#E6C665] rounded-full text-xs font-semibold mb-3 border border-[#C59B27]/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.settingsBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-amiri text-[#FDFBF7] mb-2">
              {t.settings}
            </h1>
            <p className="text-xs sm:text-sm text-[#D1C2A5] max-w-xl leading-relaxed">
              {t.settingsHeroDesc}
            </p>
          </div>

          <div className="shrink-0 flex flex-wrap items-center gap-2">
            {onOpenControlCenter && (
              <button
                onClick={onOpenControlCenter}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold backdrop-blur-md transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.quickGlassMenu}</span>
              </button>
            )}
            <span className="text-xs bg-black/30 border border-white/15 text-[#E0CEAA] px-3 py-2 rounded-xl">
              {t.version}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 1: حقوق الملكية وفريق تطوير الويب */}
      {/* ======================================================== */}
      <div
        className={`rounded-2xl p-6 sm:p-8 mb-8 shadow-md relative overflow-hidden border ${
          themeMode === 'glass'
            ? 'themed-card'
            : isDarkSurface
              ? 'bg-[#1C1C22] border-zinc-800'
              : 'bg-[#FAF6EE] border-2 border-[#D8C7A4]'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b pb-4 mb-6 ${
            isDarkSurface ? 'border-white/10' : 'border-[#E3D4B6]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                isDarkSurface
                  ? 'bg-amber-400/15 border-amber-300/30 text-amber-300'
                  : 'bg-[#8C6819]/15 border-[#8C6819]/30 text-[#8C6819]'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-lg font-bold font-amiri ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
                {t.teamCreditsTitle}
              </h2>
              <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                {t.teamCreditsSubtitle}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 bg-[#8C6819] text-white rounded-md shadow-xs">
            {t.certifiedTeam}
          </span>
        </div>

        <div
          className={`border rounded-xl p-5 mb-6 text-center sm:text-right flex flex-col sm:flex-row items-center justify-between gap-5 ${
            themeMode === 'glass'
              ? 'themed-subcard'
              : isDarkSurface
                ? 'bg-[#24242B] border-zinc-700'
                : 'bg-[#F0E6D2] border-[#DECFB3]'
          }`}
        >
          <div className="space-y-1.5">
            <div className={`text-xs font-semibold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
              فريق البرمجة وتطوير المنصة:
            </div>
            <div className={`text-xl sm:text-2xl font-bold font-sans tracking-tight ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
              {t.teamName}
            </div>
            <div className={`text-sm font-bold font-amiri flex items-center justify-center sm:justify-start gap-1.5 ${isDarkSurface ? 'text-amber-200' : 'text-[#4A3B29]'}`}>
              <span>★</span>
              <span>{t.supervision}</span>
            </div>
            <p className={`text-xs leading-relaxed max-w-lg mt-1 ${isDarkSurface ? 'text-slate-300' : 'text-[#6F604D]'}`}>
              جميع حقوق الملكية الفكرية والتطوير والبرمجة والتصميم محفوظة رسمياً لفريق تطوير الويب (<span className={`font-semibold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>Web Development Team</span>) بإشراف وإدارة المهندس <span className={`font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>إسلام وائل</span>.
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-2 w-full sm:w-auto">
            <div className={`text-[11px] text-center font-medium ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
              التواصل والمتابعة المباشرة:
            </div>

            <a
              href="/api/social/facebook"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 bg-[#1877F2] hover:bg-[#166FE5] text-white rounded-xl text-xs font-bold shadow-md transition-all hover:scale-[1.02] cursor-pointer"
              title="صفحة الفيس بوك: Web Development Team"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>صفحة فيسبوك: Web Development Team</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a
              href="/api/social/whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-xl text-xs font-bold shadow-md transition-all hover:scale-[1.02] cursor-pointer"
              title="محادثة واتساب مباشرة مع مدير فريق مطورين الويب: م/ إسلام وائل"
            >
              <MessageCircle className="w-4 h-4" />
              <span>محادثة واتساب (م/ إسلام وائل)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className={`p-3.5 flex items-center justify-between ${subCardClass}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1877F2]" />
              <div className="text-right">
                <div className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
                  اسم صفحة فيسبوك
                </div>
                <div className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#6E6150]'}`}>
                  Web Development Team
                </div>
              </div>
            </div>
            <button
              onClick={() => handleCopyText('Web Development Team', 'fb-name')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer text-xs flex items-center gap-1 ${
                isDarkSurface ? 'hover:bg-white/10 text-amber-300' : 'hover:bg-[#F2E8D5] text-[#8C6819]'
              }`}
              title="نسخ اسم الصفحة"
            >
              {copiedLink === 'fb-name' ? <CheckCheck className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span className="text-[10px]">{copiedLink === 'fb-name' ? 'تم النسخ' : 'نسخ الاسم'}</span>
            </button>
          </div>

          <div className={`p-3.5 flex items-center justify-between ${subCardClass}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#25D366]" />
              <div className="text-right">
                <div className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
                  رقم مدير فريق مطورين الويب
                </div>
                <div className={`text-[11px] font-sans ${isDarkSurface ? 'text-slate-300' : 'text-[#6E6150]'}`} dir="ltr">
                  01280995213 (م/ إسلام وائل)
                </div>
              </div>
            </div>
            <button
              onClick={() => handleCopyText('01280995213', 'wa-num')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer text-xs flex items-center gap-1 ${
                isDarkSurface ? 'hover:bg-white/10 text-amber-300' : 'hover:bg-[#F2E8D5] text-[#8C6819]'
              }`}
              title="نسخ رقم الواتساب"
            >
              {copiedLink === 'wa-num' ? <CheckCheck className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span className="text-[10px]">{copiedLink === 'wa-num' ? 'تم النسخ' : 'نسخ الرقم'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 2: لغة التطبيق */}
      {/* ======================================================== */}
      <div className={sectionCardClass}>
        <div className={`flex items-center gap-3 border-b pb-3 mb-5 ${isDarkSurface ? 'border-white/10' : 'border-[#EFE5D3]'}`}>
          <Globe className={`w-5 h-5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
          <div>
            <h2 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
              {t.language}
            </h2>
            <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
              {t.languageDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'ar', label: 'العربية (الأصلية)', nativeName: 'العربية', flag: '🇪🇬' },
            { id: 'en', label: 'English (US)', nativeName: 'English', flag: '🇬🇧' },
            { id: 'fr', label: 'Français', nativeName: 'Français', flag: '🇫🇷' },
            { id: 'ur', label: 'اردو (Urdu)', nativeName: 'اردو', flag: '🇵🇰' },
          ].map(item => {
            const isSelected = language === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectLanguage(item.id as AppLanguage)}
                className={`p-3.5 rounded-xl border-2 text-right transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? isDarkSurface
                      ? 'border-amber-300/60 bg-amber-400/18 text-white shadow-xs'
                      : 'border-[#8C6819] bg-[#F4E8D1] shadow-xs'
                    : isDarkSurface
                      ? 'border-white/15 bg-white/6 hover:border-white/30 text-slate-200'
                      : 'border-[#E0D4BD] bg-white hover:border-[#8C6819]/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{item.flag}</span>
                  {isSelected && <Check className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />}
                </div>
                <div className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{item.label}</div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7A65]'}`}>{item.nativeName}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 3: المظهر الزجاجي والخطوط */}
      {/* ======================================================== */}
      <div className={sectionCardClass}>
        <div className={`flex items-center justify-between gap-3 border-b pb-3 mb-5 ${isDarkSurface ? 'border-white/10' : 'border-[#EFE5D3]'}`}>
          <div className="flex items-center gap-3">
            <Palette className={`w-5 h-5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <div>
              <h2 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
                {t.theme}
              </h2>
              <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                {t.themeDesc}
              </p>
            </div>
          </div>

          {onOpenControlCenter && (
            <button
              onClick={onOpenControlCenter}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                themeMode === 'glass'
                  ? 'ios-glass-tile text-sky-200'
                  : isDarkSurface
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-zinc-700'
                    : 'bg-[#F2E8D3] hover:bg-[#EAE0CE] text-[#8C6819] border border-[#DFCFA8]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>لوحة آيفون</span>
            </button>
          )}
        </div>

        {/* 4-Theme Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {/* Liquid Glass Theme */}
          <button
            onClick={() => setThemeMode('glass')}
            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-right flex items-center justify-between ${
              themeMode === 'glass'
                ? 'border-sky-300 bg-gradient-to-br from-sky-500/30 to-teal-500/25 text-white shadow-md ring-2 ring-sky-300/30'
                : 'border-sky-400/40 bg-gradient-to-br from-[#0E1E36] to-[#112A3E] text-white hover:border-sky-300/70'
            }`}
          >
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                <span>{t.glass}</span>
              </div>
              <div className="text-[11px] text-sky-100/80 mt-0.5">واجهة آيفون زجاجية بالكامل</div>
            </div>
            {themeMode === 'glass' && <Check className="w-4 h-4 text-sky-300 shrink-0" />}
          </button>

          {/* Parchment */}
          <button
            onClick={() => setThemeMode('parchment')}
            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-right flex items-center justify-between ${
              themeMode === 'parchment'
                ? 'border-[#8C6819] bg-[#F5EEDF] text-[#2A241C] shadow-xs'
                : 'border-[#E0D4BD] bg-[#FAF6EE] text-[#2A241C] hover:border-[#8C6819]/60'
            }`}
          >
            <div>
              <div className="text-xs font-bold">{t.parchment}</div>
              <div className="text-[11px] text-[#7A6C58]">طابع المخطوطات الدافئ</div>
            </div>
            {themeMode === 'parchment' && <Check className="w-4 h-4 text-[#8C6819] shrink-0" />}
          </button>

          {/* Dark */}
          <button
            onClick={() => setThemeMode('dark')}
            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-right flex items-center justify-between ${
              themeMode === 'dark'
                ? 'border-[#C59B27] bg-[#1E1E22] text-white shadow-xs'
                : 'border-zinc-700 bg-[#27272D] text-white hover:border-zinc-500'
            }`}
          >
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.dark}</span>
              </div>
              <div className="text-[11px] text-zinc-400">أسود داكن للقراءة الليلية</div>
            </div>
            {themeMode === 'dark' && <Check className="w-4 h-4 text-[#C59B27] shrink-0" />}
          </button>

          {/* White */}
          <button
            onClick={() => setThemeMode('white')}
            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-right flex items-center justify-between ${
              themeMode === 'white'
                ? 'border-[#8C6819] bg-white text-[#0F172A] shadow-xs ring-2 ring-[#8C6819]/30'
                : 'border-slate-300 bg-white text-[#0F172A] hover:border-slate-400'
            }`}
          >
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-600" />
                <span>{t.white}</span>
              </div>
              <div className="text-[11px] text-slate-500">سطوع نقي وإضاءة نهارية</div>
            </div>
            {themeMode === 'white' && <Check className="w-4 h-4 text-[#8C6819] shrink-0" />}
          </button>
        </div>

        {/* Translucent Glass Menus Toggle */}
        <div
          className={`flex items-center justify-between p-4 mb-6 border rounded-2xl ${
            themeMode === 'glass'
              ? 'themed-subcard'
              : isDarkSurface
                ? 'bg-[#24242B] border-zinc-700'
                : 'bg-white border-[#E3D7C1]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isDarkSurface ? 'bg-sky-400/20 text-sky-300' : 'bg-[#F2E8D3] text-[#8C6819]'
              }`}
            >
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className={`text-xs sm:text-sm font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
                {t.glassMenus}
              </div>
              <div className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                {t.glassMenusDesc}
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={glassMenus}
            onClick={() => setGlassMenus(!glassMenus)}
            className={`w-12 h-6 rounded-full transition-colors p-1 cursor-pointer relative shrink-0 ${
              glassMenus ? 'bg-emerald-500' : isDarkSurface ? 'bg-zinc-700' : 'bg-[#D6CBB7]'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                glassMenus ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Font Family Selection */}
        <div className={`border-t pt-5 mb-5 ${isDarkSurface ? 'border-white/10' : 'border-[#EFE5D3]'}`}>
          <div className="flex items-center gap-2 mb-3">
            <Type className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <h3 className={`text-sm font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
              {t.font}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            {[
              { id: 'amiri-quran', name: 'الخط العثماني (Amiri)', sub: 'خط المصحف الشريف الكلاسيكي' },
              { id: 'noto-naskh', name: 'خط النسخ (Noto Naskh)', sub: 'واضح جداً وسهل القراءة السريعة' },
              { id: 'tajawal', name: 'خط تجوال الحديث (Tajawal)', sub: 'طابع هندسي معاصر وشيق' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setQuranFont(f.id as QuranFont)}
                className={`p-3 rounded-xl border-2 text-right transition-all cursor-pointer flex items-center justify-between ${
                  quranFont === f.id
                    ? isDarkSurface
                      ? 'border-amber-300/60 bg-amber-400/18 text-white'
                      : 'border-[#8C6819] bg-[#F4E8D1] text-[#2A241C]'
                    : isDarkSurface
                      ? 'border-white/15 bg-white/6 text-slate-200 hover:bg-white/10'
                      : 'border-[#E0D4BD] bg-white text-[#2A241C]'
                }`}
              >
                <div>
                  <div className="text-xs font-bold">{f.name}</div>
                  <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>{f.sub}</div>
                </div>
                {quranFont === f.id && <Check className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />}
              </button>
            ))}
          </div>

          {/* Font Scaling Slider */}
          <div className={`p-4 border rounded-xl ${subCardClass}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.fontSize}</span>
              <span className={`text-xs font-mono font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                {fontSize}px
              </span>
            </div>
            <input
              type="range"
              min="16"
              max="38"
              value={fontSize}
              onChange={e => setFontSize(parseInt(e.target.value, 10))}
              className="w-full accent-[#8C6819] cursor-pointer"
            />
            <div
              className={`mt-3 p-3 rounded-lg border text-center ${
                themeMode === 'glass'
                  ? 'bg-white/8 border-white/15'
                  : isDarkSurface
                    ? 'bg-[#18181D] border-zinc-800'
                    : 'bg-[#FAF7F2] border-[#EADBCA]'
              }`}
            >
              <p
                style={{ fontSize: `${fontSize}px` }}
                className={`${isDarkSurface ? 'text-white' : 'text-[#2E2820]'} ${
                  quranFont === 'amiri-quran'
                    ? 'font-quran'
                    : quranFont === 'noto-naskh'
                      ? 'font-naskh'
                      : 'font-sans font-medium'
                }`}
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 4: القارئ الافتراضي والمحافظة المصرية */}
      {/* ======================================================== */}
      <div className={sectionCardClass}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Volume2 className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
              <h3 className={`text-sm font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.reciter}</h3>
            </div>
            <p className={`text-xs mb-3 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>{t.reciterDesc}</p>
            <select
              value={selectedReciter}
              onChange={e => handleReciterChange(e.target.value)}
              className={inputClass}
            >
              {RECITERS.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.style})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <Building className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
              <h3 className={`text-sm font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.governorate}</h3>
            </div>
            <p className={`text-xs mb-3 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>حسابات الهيئة المصرية العامة للمساحة</p>
            <select
              value={selectedGovId}
              onChange={e => handleGovChange(e.target.value)}
              className={inputClass}
            >
              {EGYPT_GOVERNORATES.map(g => (
                <option key={g.name} value={g.name}>
                  {g.governorate ? `${g.governorate} - ${g.name}` : g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={`border-t pt-5 mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 ${isDarkSurface ? 'border-white/10' : 'border-[#EFE5D3]'}`}>
          <div className={`flex items-center justify-between p-3.5 ${subCardClass}`}>
            <div>
              <div className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.vibration}</div>
              <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                نبض لمسي لطيف عند كل تسبيحة وختمة الورد
              </div>
            </div>
            <button
              onClick={toggleHaptic}
              className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer relative ${
                hapticEnabled ? 'bg-[#8C6819]' : isDarkSurface ? 'bg-zinc-700' : 'bg-[#D6CBB7]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  hapticEnabled ? (isRTL ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className={`flex flex-col gap-2 p-3.5 ${subCardClass}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.notifications}</div>
                <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  تذكير يومي حنون بآية وتدبر ودعاء مبارك
                </div>
              </div>
              <button
                onClick={toggleDailyNotification}
                aria-label={t.notifications}
                className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer relative shrink-0 ${
                  dailyNotification ? 'bg-[#8C6819]' : isDarkSurface ? 'bg-zinc-700' : 'bg-[#D6CBB7]'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    dailyNotification ? (isRTL ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            {notificationStatusMsg && (
              <p
                className={`text-[11px] leading-snug ${
                  notificationError
                    ? isDarkSurface ? 'text-rose-300' : 'text-rose-700'
                    : isDarkSurface ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                {notificationStatusMsg}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 5: تثبيت التطبيق والعمل بدون إنترنت */}
      {/* ======================================================== */}
      <div className={sectionCardClass}>
        <div className={`flex items-center gap-3 border-b pb-3 mb-5 ${isDarkSurface ? 'border-white/10' : 'border-[#EFE5D3]'}`}>
          <Smartphone className={`w-5 h-5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
          <div>
            <h2 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>
              تثبيت التطبيق والتشغيل الكامل بدون إنترنت (PWA)
            </h2>
            <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
              حوّل الموقع إلى برنامج مستقل على شاشة جهازك يعمل بدون أي اتصال بالإنترنت
            </p>
          </div>
        </div>

        {/* Android APK Download Card */}
        <div
          className={`p-4 rounded-xl border mb-4 shadow-xs ${
            themeMode === 'glass'
              ? 'bg-emerald-500/12 border-emerald-400/30 backdrop-blur-md'
              : isDarkSurface
                ? 'bg-emerald-950/30 border-emerald-500/30'
                : 'bg-gradient-to-br from-emerald-950/5 via-emerald-500/10 to-[#FAF5E8] border-emerald-600/30'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div className={`text-xs font-bold flex items-center gap-1.5 ${isDarkSurface ? 'text-emerald-200' : 'text-emerald-900'}`}>
                  <span>تنزيل تطبيق أندرويد بصيغة ملف APK</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono font-bold">
                    v{APK_VERSION}
                  </span>
                </div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#6E6150]'}`}>
                  حزمة التثبيت المباشرة الموقعة رقمياً بأحدث التحديثات · أوفلاين 100% بدون متجر
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 mt-3">
            <a
              href={`${APK_STATIC_PATH}?v=${APK_VERSION}`}
              download={APK_FILENAME}
              onClick={(e) => {
                e.preventDefault();
                triggerApkDownload();
              }}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer text-center"
            >
              <Download className="w-4 h-4" />
              <span>تحميل ملف APK v{APK_VERSION} الآن (تنزيل فوري للهاتف)</span>
            </a>

            {onOpenApkModal && (
              <button
                onClick={onOpenApkModal}
                className={`w-full sm:w-auto py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  isDarkSurface
                    ? 'bg-white/10 hover:bg-white/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-white hover:bg-emerald-50 border-emerald-600/40 text-emerald-900'
                }`}
              >
                <span>دليل التثبيت والمشاركة</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* PWA Install Action Card */}
        <div
          className={`p-4 rounded-xl border mb-4 ${
            themeMode === 'glass'
              ? 'themed-subcard'
              : isDarkSurface
                ? 'bg-[#24242B] border-amber-500/30'
                : 'bg-gradient-to-br from-[#F5EEDD] to-[#FAF5E8] border-[#D4AF37]/40'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className={`text-xs font-bold flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                <span>تثبيت البرنامج على جهازك (موبايل / كمبيوتر PWA)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-normal">
                  بدون متجر وبدون نت
                </span>
              </div>
              <p className={`text-[11px] mt-1 leading-relaxed ${isDarkSurface ? 'text-slate-300' : 'text-[#6E6150]'}`}>
                يعمل البرنامج كتطبيق أصلي مستقل في نافذة خاصة دون شريط متصفح، ويفتح بسرعة فائقة بلمسة واحدة من شاشتك الرئيسية.
              </p>
            </div>
          </div>
          <PWAInstallButton variant="card" />
        </div>

        {/* Quran Offline Status & Manager */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className={`p-3.5 flex items-start gap-2.5 ${subCardClass}`}>
            <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${isDarkSurface ? 'text-emerald-400' : 'text-emerald-600'}`} />
            <div>
              <div className={`text-xs font-bold ${isDarkSurface ? 'text-emerald-200' : 'text-emerald-900'}`}>
                نصوص المصحف الشريف (604 صفحة)
              </div>
              <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-emerald-700/80'}`}>
                مخزنة 100% في ملفات التطبيق (IndexedDB) وتعمل دائماً أوفلاين دون إنترنت.
              </div>
            </div>
          </div>

          {onOpenOfflineManager && (
            <button
              onClick={onOpenOfflineManager}
              className={`p-3.5 flex items-center justify-between text-right transition-colors cursor-pointer group ${subCardClass} ${
                isDarkSurface ? 'hover:bg-white/12' : 'hover:bg-[#FAF5E8]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <HardDrive className={`w-4 h-4 shrink-0 mt-0.5 group-hover:scale-110 transition-transform ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <div>
                  <div className={`text-xs font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                    مركز التحميل الصوتي والأوفلاين
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                    تحميل السور والأجزاء للاستماع بدون إنترنت
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            </button>
          )}
        </div>

        {/* Storage Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={handleClearCache}
            className={`p-3.5 text-right transition-colors cursor-pointer ${subCardClass}`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.clearCache}</span>
              <RotateCcw className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            </div>
            <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
              {cacheClearSuccess ? (
                <span className="text-emerald-500 font-bold">{t.cacheCleared}</span>
              ) : (
                'تحديث صفحات المصحف والصور المخزنة'
              )}
            </div>
          </button>

          <button
            onClick={handleResetCounters}
            className={`p-3.5 text-right transition-colors cursor-pointer ${subCardClass}`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>{t.resetCounters}</span>
              <RotateCcw className={`w-4 h-4 ${isDarkSurface ? 'text-amber-400' : 'text-amber-700'}`} />
            </div>
            <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
              {resetSuccess ? (
                <span className="text-emerald-500 font-bold">تم تصفير العدادات</span>
              ) : (
                'إعادة البدء في أذكار الصباح والمساء'
              )}
            </div>
          </button>

          {onOpenWidgetModal && (
            <button
              onClick={onOpenWidgetModal}
              className={`p-3.5 text-right transition-colors cursor-pointer ${subCardClass}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>ودجيت شاشة الهاتف</span>
                <Smartphone className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
              </div>
              <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                إضافة ودجيت المواقيت أو الآية أوفلاين
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Footer Statement */}
      <div className={`text-center text-xs pt-4 border-t ${isDarkSurface ? 'text-slate-300 border-white/15' : 'text-[#8C7A65] border-[#EADBCA]'}`}>
        <p className={`font-amiri text-sm font-semibold mb-1 ${isDarkSurface ? 'text-slate-100' : 'text-[#4A3C2A]'}`}>
          {t.copyright}
        </p>
        <p className={`text-[11px] ${isDarkSurface ? 'text-slate-400' : 'text-[#A6957E]'}`}>
          {t.appName} · {t.version} · صمم بكل إتقان ومحبة لوجه الله تعالى
        </p>
      </div>
    </div>
  );
};
