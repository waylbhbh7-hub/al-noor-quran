import React from 'react';
import { WifiOff, ShieldCheck } from 'lucide-react';
import { useOnlineStatus } from '../utils/useOnlineStatus';
import { useTheme } from '../context/ThemeContext';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';

  if (isOnline) return null;

  return (
    <aside
      aria-label="حالة الاتصال"
      className={`fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:max-w-sm z-40 flex items-center gap-3 px-4 py-2.5 rounded-2xl border shadow-xl text-xs animate-in fade-in slide-in-from-bottom-2 duration-300 ${
        isGlassActive
          ? 'ios-glass-dock'
          : 'bg-[#241E15]/95 border-[#8C6819]/50 text-amber-100'
      }`}
    >
      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
        <WifiOff className="w-4 h-4" />
      </div>
      <div className="flex-1">
        <div
          className={`font-bold flex items-center gap-1.5 ${
            isDarkSurface || !isGlassActive ? 'text-amber-200' : 'text-[#8C6819]'
          }`}
        >
          <span>وضع عدم الاتصال (أوفلاين)</span>
          <span
            className={`inline-flex items-center gap-0.5 text-[10px] font-normal ${
              isDarkSurface || !isGlassActive ? 'text-emerald-300' : 'text-emerald-700'
            }`}
          >
            <ShieldCheck className="w-3 h-3" /> يعمل 100%
          </span>
        </div>
        <p
          className={`text-[11px] leading-tight mt-0.5 ${
            isDarkSurface || !isGlassActive ? 'text-slate-300' : 'text-[#5A4D3B]'
          }`}
        >
          المصحف كامل وتلاواتك المحفوظة والأذكار تعمل بالكامل من ملفات التطبيق.
        </p>
      </div>
    </aside>
  );
};
