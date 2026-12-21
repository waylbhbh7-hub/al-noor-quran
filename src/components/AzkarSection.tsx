import React, { useState, useEffect } from 'react';
import { Sun, Moon, CheckCircle2, Check, RotateCcw, Copy, CheckCheck, Heart } from 'lucide-react';
import { AZKAR_DATA } from '../data/azkar';
import { Dhikr } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export const AzkarSection: React.FC = () => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [activeCategory, setActiveCategory] = useState<'morning' | 'evening' | 'after_prayer' | 'sleep' | 'duaa'>('morning');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [counts, setCounts] = useState<{ [id: string]: number }>(() => {
    const saved = localStorage.getItem('alnoor_azkar_counts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  });

  useEffect(() => {
    setCounts(prev => {
      const next = { ...prev };
      let changed = false;
      AZKAR_DATA.forEach(d => {
        if (next[d.id] === undefined) {
          next[d.id] = d.count;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('alnoor_azkar_counts', JSON.stringify(counts));
  }, [counts]);

  const handleDecrement = (dhikr: Dhikr) => {
    const current = counts[dhikr.id] !== undefined ? counts[dhikr.id] : dhikr.count;
    if (current > 0) {
      const nextVal = current - 1;
      setCounts(prev => ({ ...prev, [dhikr.id]: nextVal }));

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        if (nextVal === 0) {
          navigator.vibrate([40, 50, 40]);
        } else {
          navigator.vibrate(25);
        }
      }
    }
  };

  const handleResetCategory = () => {
    const categoryAzkar = AZKAR_DATA.filter(d => d.category === activeCategory);
    setCounts(prev => {
      const next = { ...prev };
      categoryAzkar.forEach(d => {
        next[d.id] = d.count;
      });
      return next;
    });
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredAzkar = AZKAR_DATA.filter(d => d.category === activeCategory);
  const totalInCat = filteredAzkar.length;
  const completedInCat = filteredAzkar.filter(d => (counts[d.id] ?? d.count) === 0).length;
  const progressPercent = totalInCat > 0 ? Math.round((completedInCat / totalInCat) * 100) : 0;

  const categories = [
    { id: 'morning', label: t.azkarMorning, icon: Sun },
    { id: 'evening', label: t.azkarEvening, icon: Moon },
    { id: 'after_prayer', label: t.azkarAfterPrayer, icon: CheckCircle2 },
    { id: 'sleep', label: t.azkarSleep, icon: Moon },
    { id: 'duaa', label: t.azkarDuaa, icon: Heart },
  ] as const;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-2 mb-6 scrollbar-none">
        {categories.map(c => {
          const Icon = c.icon;
          const isActive = activeCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                isActive
                  ? themeMode === 'glass'
                    ? 'bg-amber-400/25 text-amber-200 border border-amber-300/45 shadow-sm backdrop-blur-md'
                    : 'bg-[#8C6819] text-white shadow-2xs'
                  : isGlassActive
                    ? isDarkSurface
                      ? 'ios-glass-tile text-slate-200'
                      : 'ios-glass-tile text-[#4A3E2D]'
                    : isDarkSurface
                      ? 'bg-[#222228] text-zinc-300 border border-zinc-700 hover:bg-[#2A2A32]'
                      : 'bg-[#F2EBDC] text-[#5C503F] hover:bg-[#EAE0CE] border border-[#DDD0B7]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`flex items-center justify-between p-4 rounded-2xl mb-6 border transition-all ${
          themeMode === 'glass'
            ? 'themed-card'
            : themeMode === 'dark'
              ? 'bg-[#1D1D22] border-zinc-800 shadow-sm'
              : themeMode === 'white'
                ? 'bg-white border-slate-200 shadow-2xs'
                : 'bg-[#F4EEDF] border-[#E0D4BA] shadow-2xs'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-xs font-mono border ${
              themeMode === 'glass'
                ? 'bg-amber-400/20 border-amber-300/35 text-amber-200'
                : isDarkSurface
                  ? 'bg-zinc-800 border-zinc-700 text-amber-400'
                  : 'bg-[#EAE0CE] border-[#DFCFA8] text-[#8C6819]'
            }`}
          >
            {progressPercent}%
          </div>
          <div>
            <p className={`text-xs font-bold ${isDarkSurface ? 'text-slate-100' : 'text-[#3D3325]'}`}>
              {t.azkarCompletedOf} {completedInCat} / {totalInCat}
            </p>
            <div className={`w-36 sm:w-48 h-1.5 rounded-full overflow-hidden mt-1.5 ${isDarkSurface ? 'bg-white/15' : 'bg-[#E2D6BE]'}`}>
              <div
                className={`h-full transition-all duration-300 rounded-full ${isDarkSurface ? 'bg-amber-400' : 'bg-[#8C6819]'}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleResetCategory}
          className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer ${
            themeMode === 'glass'
              ? 'ios-glass-tile text-slate-200 hover:text-amber-200'
              : isDarkSurface
                ? 'text-zinc-300 hover:text-amber-400 hover:bg-zinc-800'
                : 'text-[#7A6C58] hover:text-[#8C6819] hover:bg-[#EAE0CE]'
          }`}
          title={t.azkarReset}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.azkarReset}</span>
        </button>
      </div>

      <div className="space-y-4">
        {filteredAzkar.map((dhikr, idx) => {
          const remaining = counts[dhikr.id] !== undefined ? counts[dhikr.id] : dhikr.count;
          const isDone = remaining === 0;

          return (
            <div
              key={dhikr.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                isDone
                  ? themeMode === 'glass'
                    ? 'themed-subcard opacity-75'
                    : isDarkSurface
                      ? 'bg-zinc-900/60 border-zinc-800 opacity-75'
                      : 'bg-[#F4F1E8]/70 border-[#DED4BE] opacity-75'
                  : themeMode === 'glass'
                    ? 'themed-card hover:border-white/35'
                    : isDarkSurface
                      ? 'bg-[#1D1D22] border-zinc-800 hover:border-amber-500/40 shadow-sm'
                      : 'bg-white border-[#E3D9C3] hover:border-[#D4AF37] shadow-2xs'
              }`}
            >
              <div
                className={`flex items-center justify-between text-xs mb-3 pb-2 border-b ${
                  isDarkSurface ? 'text-slate-300 border-white/10' : 'text-[#857764] border-[#F0E6D0]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full font-bold text-[11px] flex items-center justify-center font-mono ${
                      themeMode === 'glass'
                        ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                        : isDarkSurface
                          ? 'bg-zinc-800 text-amber-400'
                          : 'bg-[#F3ECE0] text-[#8C6819]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{t.azkarRepeatReq} {dhikr.count}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyText(dhikr.id, dhikr.text)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isDarkSurface
                        ? 'text-slate-300 hover:text-amber-300 hover:bg-white/10'
                        : 'text-[#9A8D7B] hover:text-[#8C6819]'
                    }`}
                    title="نسخ الذكر"
                  >
                    {copiedId === dhikr.id ? (
                      <CheckCheck className={`w-4 h-4 ${isDarkSurface ? 'text-emerald-400' : 'text-emerald-700'}`} />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <p
                className={`font-quran text-base sm:text-lg leading-loose text-right mb-4 ${
                  isDarkSurface ? 'text-slate-50 selection:bg-amber-400/30' : 'text-[#2E2820] selection:bg-[#EBE0C7]'
                }`}
              >
                {dhikr.text}
              </p>

              {dhikr.virtue && (
                <div
                  className={`border-r-2 p-2.5 rounded-l-xl text-xs mb-4 leading-relaxed ${
                    themeMode === 'glass'
                      ? 'bg-white/8 border-amber-300 text-slate-200'
                      : isDarkSurface
                        ? 'bg-zinc-800/70 border-amber-400 text-zinc-300'
                        : 'bg-[#FAF5E8] border-[#8C6819] text-[#6B5E4A]'
                  }`}
                >
                  <span className={`font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>{t.azkarVirtue} </span>
                  {dhikr.virtue}
                  {dhikr.reference && (
                    <span className={isDarkSurface ? 'text-slate-400' : 'text-[#998A75]'}> ({dhikr.reference})</span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7D69]'}`}>
                  {isDone ? (
                    <span className={`inline-flex items-center gap-1 font-semibold ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-800'}`}>
                      <Check className="w-4 h-4" /> {t.azkarDone}
                    </span>
                  ) : (
                    <span>
                      {t.azkarRemaining}{' '}
                      <strong className={`font-mono text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                        {remaining}
                      </strong>
                    </span>
                  )}
                </span>

                <button
                  onClick={() => handleDecrement(dhikr)}
                  disabled={isDone}
                  className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs select-none active:scale-95 ${
                    isDone
                      ? isDarkSurface
                        ? 'bg-white/10 text-slate-400 cursor-default'
                        : 'bg-[#EAE2D1] text-[#918370] cursor-default'
                      : themeMode === 'glass'
                        ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40 backdrop-blur-md'
                        : 'bg-[#8C6819] hover:bg-[#725310] text-white'
                  }`}
                >
                  {isDone ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.azkarFinished}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.azkarTapCount}</span>
                      <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-mono text-xs">
                        {remaining}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
