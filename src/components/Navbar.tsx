import React from 'react';
import { AppTab } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { Smartphone, HardDrive, SlidersHorizontal } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenDeviceWidgetModal?: () => void;
  onOpenOfflineManager?: () => void;
  onOpenApkModal?: () => void;
  onOpenControlCenter?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenDeviceWidgetModal,
  onOpenOfflineManager,
  onOpenApkModal,
  onOpenControlCenter,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';

  const getHeaderClass = () => {
    if (isGlassActive) {
      return 'ios-glass-bar border-b';
    }
    if (themeMode === 'dark') {
      return 'bg-[#18181B] border-b border-[#2E2E36]';
    }
    if (themeMode === 'white') {
      return 'bg-white border-b border-slate-200';
    }
    return 'bg-[#FAF7F2] border-b border-[#E8DEC7]';
  };

  const getNavButtonClass = (isActive: boolean) => {
    if (isGlassActive) {
      if (isActive) {
        return isDarkSurface
          ? 'bg-white/20 text-amber-200 font-bold shadow-xs border border-white/25'
          : 'bg-white/85 text-[#8C6819] font-bold shadow-xs border border-[#DFCFA8]/60';
      }
      return isDarkSurface
        ? 'text-slate-200/85 hover:text-white hover:bg-white/10'
        : 'text-[#5A4D3B] hover:text-[#2E2820] hover:bg-white/50';
    }
    if (isActive) {
      return isDarkSurface
        ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5'
        : 'text-[#8C6819] font-bold border-b-2 border-[#8C6819] pb-0.5';
    }
    return isDarkSurface
      ? 'text-zinc-300 hover:text-amber-300'
      : 'text-[#6B5E4C] hover:text-[#8C6819]';
  };

  const getSecondaryActionClass = () => {
    if (isGlassActive) {
      return isDarkSurface
        ? 'ios-glass-tile text-slate-100'
        : 'ios-glass-tile text-[#8C6819]';
    }
    return isDarkSurface
      ? 'bg-[#27272D] hover:bg-[#32323A] border border-[#3F3F46] text-amber-300'
      : 'bg-[#FAF3E3] hover:bg-[#F3E7CC] border border-[#DFCFA8] text-[#8C6819]';
  };

  return (
    <header className={`sticky top-0 z-40 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 select-none transition-colors duration-200 ${getHeaderClass()}`}>
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onTabChange('quran');
        }}
        className={`text-lg sm:text-2xl font-bold font-amiri tracking-tight transition-colors whitespace-nowrap shrink-0 ${
          isDarkSurface
            ? 'text-amber-100 hover:text-amber-300'
            : 'text-[#2E2820] hover:text-[#8C6819]'
        }`}
      >
        {t.appName}
      </a>

      {/* Zone 2: Navigation Links (iOS Frosted Glass Segmented Track when glassMenus enabled) */}
      <nav
        className={`hidden md:flex items-center gap-1.5 text-sm font-medium ${
          isGlassActive
            ? `p-1 rounded-2xl border ${
                isDarkSurface
                  ? 'bg-white/8 border-white/15 backdrop-blur-xl'
                  : 'bg-white/45 border-white/70 backdrop-blur-xl shadow-2xs'
              }`
            : 'gap-5'
        }`}
      >
        {(
          [
            { id: 'quran', label: t.quran },
            { id: 'azkar', label: t.azkar },
            { id: 'tasbeeh', label: t.tasbeeh },
            { id: 'prayer', label: t.prayerTimes },
            { id: 'qibla', label: t.qibla },
            { id: 'settings', label: t.settings },
          ] as { id: AppTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              isGlassActive ? 'px-3 py-1.5 rounded-xl text-xs lg:text-sm' : ''
            } ${getNavButtonClass(activeTab === item.id)}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Zone 3: Control Center Glass Trigger, APK, Offline & PWA Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {onOpenControlCenter && (
          <button
            onClick={onOpenControlCenter}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${getSecondaryActionClass()}`}
            title={t.controlCenterTitle}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{t.glassMenuBtn}</span>
          </button>
        )}

        {onOpenApkModal && (
          <button
            onClick={onOpenApkModal}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            title={t.downloadApk}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.downloadApk}</span>
            <span className="sm:hidden font-mono">APK</span>
          </button>
        )}

        {onOpenOfflineManager && (
          <button
            onClick={onOpenOfflineManager}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${getSecondaryActionClass()}`}
            title={t.offlineCenter}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t.offline}</span>
          </button>
        )}

        {onOpenDeviceWidgetModal && (
          <button
            onClick={onOpenDeviceWidgetModal}
            className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${getSecondaryActionClass()}`}
            title={t.widget}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t.widget}</span>
          </button>
        )}
        <PWAInstallButton variant="navbar" />
      </div>
    </header>
  );
};
