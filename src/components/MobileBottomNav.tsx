import React from 'react';
import { BookOpen, Sun, CircleDot, Clock, Compass, Settings } from 'lucide-react';
import { AppTab } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ activeTab, onTabChange }) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';

  const tabs = [
    { id: 'quran', label: t.quranShort, icon: BookOpen },
    { id: 'azkar', label: t.azkarShort, icon: Sun },
    { id: 'tasbeeh', label: t.tasbeehShort, icon: CircleDot },
    { id: 'prayer', label: t.prayerShort, icon: Clock },
    { id: 'qibla', label: t.qiblaShort, icon: Compass },
    { id: 'settings', label: t.settingsShort, icon: Settings },
  ] as const;

  const handleClick = (tabId: AppTab) => {
    if (tabId === activeTab && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(15);
      } catch {
        // ignore
      }
    }
    onTabChange(tabId);
  };

  return (
    <nav
      className={`md:hidden fixed z-40 px-1.5 py-1.5 pb-safe flex items-center justify-around transition-all ${
        isGlassActive
          ? 'bottom-2 left-2.5 right-2.5 rounded-[22px] ios-glass-dock'
          : themeMode === 'dark'
            ? 'bottom-0 left-0 right-0 bg-[#18181B]/95 border-t border-[#2E2E36] shadow-lg'
            : themeMode === 'white'
              ? 'bottom-0 left-0 right-0 bg-white/95 border-t border-slate-200 shadow-lg'
              : 'bottom-0 left-0 right-0 bg-[#FAF7F2]/95 border-t border-[#E8DEC7] shadow-lg'
      }`}
    >
      {tabs.map((t) => {
        const Icon = t.icon;
        const isActive = activeTab === t.id;

        return (
          <button
            key={t.id}
            onClick={() => handleClick(t.id)}
            title={isActive ? `${t.label} (اضغط مجدداً للرجوع لبداية الصفحة)` : t.label}
            className={`flex flex-col items-center justify-center min-h-[44px] py-1 px-2 rounded-2xl transition-all active:scale-95 cursor-pointer select-none relative ${
              isActive
                ? isDarkSurface
                  ? 'text-amber-300'
                  : 'text-[#8C6819]'
                : isDarkSurface
                  ? 'text-slate-300/80 hover:text-white'
                  : 'text-[#827461] hover:text-[#2E2820]'
            }`}
          >
            <div
              className={`px-2.5 py-1 rounded-xl transition-all ${
                isActive
                  ? isGlassActive
                    ? isDarkSurface
                      ? 'bg-white/18 border border-white/25 shadow-xs'
                      : 'bg-white/85 border border-[#DFCFA8]/60 shadow-xs'
                    : isDarkSurface
                      ? 'bg-amber-400/15'
                      : 'bg-[#F2E8D3]'
                  : ''
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span
              className={`text-[10px] mt-0.5 tracking-tight whitespace-nowrap ${
                isActive ? 'font-bold' : 'font-medium'
              }`}
            >
              {t.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
