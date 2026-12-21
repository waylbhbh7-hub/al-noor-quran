import React from 'react';
import {
  X,
  Moon,
  Sun,
  ScrollText,
  Layers,
  BookOpen,
  Compass,
  Clock,
  CircleDot,
  Settings,
  Smartphone,
  HardDrive,
  Type,
  Check,
  SlidersHorizontal,
  Globe
} from 'lucide-react';
import { AppLanguage, AppTab, QuranFont, ThemeMode } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface GlassControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenOfflineManager: () => void;
  onOpenDeviceWidgetModal: () => void;
  onOpenApkModal: () => void;
}

export const GlassControlCenter: React.FC<GlassControlCenterProps> = ({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  onOpenOfflineManager,
  onOpenDeviceWidgetModal,
  onOpenApkModal,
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
  const { language, setLanguage, t, dir, isRTL } = useLanguage();

  if (!isOpen) return null;

  const themes: {
    id: ThemeMode;
    label: string;
    sub: string;
    icon: React.ReactNode;
    previewClass: string;
  }[] = [
    {
      id: 'glass',
      label: t.themeGlassShort,
      sub: t.themeGlassSub,
      icon: (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="6" y="2" width="12" height="20" rx="3" />
          <rect x="9.5" y="4.5" width="5" height="1.6" rx="0.8" fill="currentColor" stroke="none" />
          <line x1="9.5" y1="19" x2="14.5" y2="19" strokeWidth="1.8" />
        </svg>
      ),
      previewClass: 'bg-gradient-to-br from-teal-400/40 via-sky-500/35 to-amber-400/30 text-amber-200 border-white/35',
    },
    {
      id: 'parchment',
      label: t.themeParchmentShort,
      sub: t.themeParchmentSub,
      icon: <ScrollText className="w-4 h-4" />,
      previewClass: 'bg-[#EADBBB] text-[#8C6819] border-[#C59B27]/50',
    },
    {
      id: 'dark',
      label: t.themeDarkShort,
      sub: t.themeDarkSub,
      icon: <Moon className="w-4 h-4" />,
      previewClass: 'bg-[#18181B] text-amber-400 border-zinc-600',
    },
    {
      id: 'white',
      label: t.themeWhiteShort,
      sub: t.themeWhiteSub,
      icon: <Sun className="w-4 h-4" />,
      previewClass: 'bg-white text-slate-700 border-slate-300',
    },
  ];

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'quran', label: t.quranShort, icon: BookOpen },
    { id: 'azkar', label: t.azkarShort, icon: Sun },
    { id: 'tasbeeh', label: t.tasbeehShort, icon: CircleDot },
    { id: 'prayer', label: t.prayerShort, icon: Clock },
    { id: 'qibla', label: t.qiblaShort, icon: Compass },
    { id: 'settings', label: t.settingsShort, icon: Settings },
  ];

  const fonts: { id: QuranFont; label: string }[] = [
    { id: 'amiri-quran', label: t.fontUthmani },
    { id: 'noto-naskh', label: t.fontNaskh },
    { id: 'tajawal', label: t.fontTajawal },
  ];

  const languages: { id: AppLanguage; label: string }[] = [
    { id: 'ar', label: 'العربية' },
    { id: 'en', label: 'EN' },
    { id: 'fr', label: 'FR' },
    { id: 'ur', label: 'اردو' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-start sm:justify-end bg-black/45 backdrop-blur-md p-2 sm:p-5 transition-opacity"
      dir={dir}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.controlCenterTitle}
    >
      <div
        className={`ios-glass-sheet w-full sm:max-w-[410px] rounded-[28px] p-4 sm:p-5 max-h-[90vh] overflow-y-auto transition-transform duration-200 ${
          isDarkSurface ? 'text-slate-100' : 'text-[#24201D]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-current opacity-25 mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ios-glass-tile ${
              isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
            }`}>
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold leading-tight">
                {t.controlCenterTitle}
              </h2>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300/80' : 'text-[#6E6150]'}`}>
                {t.controlCenterSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full ios-glass-tile flex items-center justify-center cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 0. Quick Language Switcher */}
        <div className="ios-glass-tile rounded-2xl p-2.5 mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold shrink-0 px-1">
            <Globe className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
          </div>
          <div className={`grid grid-cols-4 gap-1 flex-1 p-0.5 rounded-xl ${
            isDarkSurface ? 'bg-black/25' : 'bg-black/5'
          }`}>
            {languages.map((langItem) => {
              const active = language === langItem.id;
              return (
                <button
                  key={langItem.id}
                  onClick={() => setLanguage(langItem.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? isDarkSurface
                        ? 'bg-amber-400/25 text-amber-200 shadow-xs'
                        : 'bg-white text-[#8C6819] shadow-xs'
                      : isDarkSurface
                        ? 'text-slate-300 hover:text-white'
                        : 'text-[#6E6150] hover:text-[#24201D]'
                  }`}
                >
                  {langItem.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. Theme Selector Grid (4 Themes including Liquid Glass) */}
        <div className="mb-4">
          <div className={`text-[11px] font-bold mb-2 ${isDarkSurface ? 'text-slate-300' : 'text-[#5A4D3B]'}`}>
            {t.themeSectionTitle}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {themes.map((item) => {
              const isSelected = themeMode === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setThemeMode(item.id)}
                  className={`ios-glass-tile rounded-2xl p-3 ${isRTL ? 'text-right' : 'text-left'} flex items-center gap-2.5 cursor-pointer relative ${
                    isSelected
                      ? isDarkSurface
                        ? 'ring-2 ring-amber-400/90 bg-white/20!'
                        : 'ring-2 ring-[#8C6819] bg-white/90!'
                      : ''
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.previewClass}`}>
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate flex items-center gap-1">
                      <span>{item.label}</span>
                    </div>
                    <div className={`text-[10px] truncate ${isDarkSurface ? 'text-slate-300/80' : 'text-[#7A6C58]'}`}>
                      {item.sub}
                    </div>
                  </div>
                  {isSelected && (
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                      isDarkSurface ? 'bg-amber-400 text-slate-950' : 'bg-[#8C6819] text-white'
                    }`}>
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Translucent iPhone Glass Menus Switch */}
        <div className="ios-glass-tile rounded-2xl p-3.5 mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isDarkSurface ? 'bg-sky-400/20 text-sky-300' : 'bg-[#8C6819]/12 text-[#8C6819]'
            }`}>
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{t.glassMenus}</div>
              <div className={`text-[10px] truncate ${isDarkSurface ? 'text-slate-300/80' : 'text-[#7A6C58]'}`}>
                {themeMode === 'glass'
                  ? t.glassMenusAutoOn
                  : t.glassMenusDesc}
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={glassMenus || themeMode === 'glass'}
            disabled={themeMode === 'glass'}
            onClick={() => setGlassMenus(!glassMenus)}
            className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 cursor-pointer relative disabled:opacity-80 ${
              glassMenus || themeMode === 'glass'
                ? 'bg-emerald-500'
                : isDarkSurface
                  ? 'bg-white/20'
                  : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                glassMenus || themeMode === 'glass' ? (isRTL ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 3. Quick Navigation Frosted Tiles */}
        <div className="mb-4">
          <div className={`text-[11px] font-bold mb-2 ${isDarkSurface ? 'text-slate-300' : 'text-[#5A4D3B]'}`}>
            {t.quickNavTitle}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => {
                    onTabChange(nav.id);
                    onClose();
                  }}
                  className={`ios-glass-tile rounded-2xl py-2.5 px-2 flex flex-col items-center justify-center gap-1.5 min-h-[58px] cursor-pointer ${
                    isActive
                      ? isDarkSurface
                        ? 'bg-amber-400/25! border-amber-300/60! text-amber-200'
                        : 'bg-[#8C6819]! text-white border-[#8C6819]!'
                      : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] font-bold whitespace-nowrap">{nav.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Typography & Font Capsule */}
        <div className="ios-glass-tile rounded-2xl p-3.5 mb-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Type className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
              <span>{t.quranFontSizeTitle}</span>
            </div>
            <span className={`text-[11px] font-mono tabular-nums font-bold px-2 py-0.5 rounded-lg ${
              isDarkSurface ? 'bg-white/15 text-amber-300' : 'bg-[#8C6819]/12 text-[#8C6819]'
            }`}>
              {fontSize}px
            </span>
          </div>

          <input
            type="range"
            min={16}
            max={38}
            step={2}
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
            className="w-full accent-amber-500 cursor-pointer"
            aria-label="حجم خط المصحف"
          />

          <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${
            isDarkSurface ? 'bg-black/25' : 'bg-black/5'
          }`}>
            {fonts.map((f) => {
              const active = quranFont === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setQuranFont(f.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? isDarkSurface
                        ? 'bg-white/20 text-amber-200 shadow-xs'
                        : 'bg-white text-[#8C6819] shadow-xs'
                      : isDarkSurface
                        ? 'text-slate-300 hover:text-white'
                        : 'text-[#6E6150] hover:text-[#24201D]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Quick Utility Strip */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => {
              onClose();
              onOpenOfflineManager();
            }}
            className="ios-glass-tile rounded-2xl p-2.5 flex flex-col items-center gap-1 text-center cursor-pointer"
          >
            <HardDrive className={`w-4 h-4 ${isDarkSurface ? 'text-sky-300' : 'text-[#8C6819]'}`} />
            <span className="text-[10px] font-bold whitespace-nowrap">{t.offlineCenter}</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenDeviceWidgetModal();
            }}
            className="ios-glass-tile rounded-2xl p-2.5 flex flex-col items-center gap-1 text-center cursor-pointer"
          >
            <Layers className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <span className="text-[10px] font-bold whitespace-nowrap">{t.widgetTile}</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenApkModal();
            }}
            className="ios-glass-tile rounded-2xl p-2.5 flex flex-col items-center gap-1 text-center cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-bold whitespace-nowrap">{t.apkTile}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
