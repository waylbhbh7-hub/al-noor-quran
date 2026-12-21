import React, { useState, useEffect } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export const TasbeehSection: React.FC = () => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [currentDhikr, setCurrentDhikr] = useState('سبحان الله');
  const [target, setTarget] = useState<number>(33);
  const [count, setCount] = useState<number>(() => {
    const saved = localStorage.getItem('alnoor_tasbeeh_count');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [totalCount, setTotalCount] = useState<number>(() => {
    const saved = localStorage.getItem('alnoor_tasbeeh_total');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [soundEnabled, setSoundEnabled] = useState(false);

  const presets = [
    'سبحان الله',
    'الحمد لله',
    'لا إله إلا الله',
    'الله أكبر',
    'أستغفر الله وأتوب إليه',
    'لا حول ولا قوة إلا بالله',
    'اللهم صلِّ وسلم على نبينا محمد',
  ];

  useEffect(() => {
    localStorage.setItem('alnoor_tasbeeh_count', count.toString());
  }, [count]);

  useEffect(() => {
    localStorage.setItem('alnoor_tasbeeh_total', totalCount.toString());
  }, [totalCount]);

  const handleBeadClick = () => {
    const nextCount = count + 1;
    const nextTotal = totalCount + 1;

    setCount(nextCount);
    setTotalCount(nextTotal);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (target > 0 && nextCount % target === 0) {
        navigator.vibrate([40, 60, 40]);
      } else {
        navigator.vibrate(20);
      }
    }

    if (soundEnabled && typeof window !== 'undefined' && window.AudioContext) {
      try {
        const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(target > 0 && nextCount % target === 0 ? 880 : 440, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08);
      } catch {
        // Ignore
      }
    }
  };

  const handleResetCurrent = () => {
    setCount(0);
  };

  const handleResetTotal = () => {
    if (window.confirm(t.tasbeehResetConfirm)) {
      setTotalCount(0);
      setCount(0);
    }
  };

  const progressPercent = target > 0 ? Math.min(100, Math.round(((count % target) / target) * 100)) : 100;
  const cycleCount = target > 0 ? Math.floor(count / target) : 0;

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col items-center">
      <div className="text-center mb-5">
        <h2 className={`text-xl sm:text-2xl font-bold font-amiri mb-1 ${isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'}`}>
          {t.tasbeehTitle}
        </h2>
        <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
          ﴿ فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ ﴾
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 mb-6 max-w-lg">
        {presets.map(p => (
          <button
            key={p}
            onClick={() => {
              setCurrentDhikr(p);
              setCount(0);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              currentDhikr === p
                ? themeMode === 'glass'
                  ? 'bg-amber-400/25 text-amber-200 border border-amber-300/45 backdrop-blur-md shadow-sm'
                  : 'bg-[#8C6819] text-white shadow-2xs'
                : isGlassActive
                  ? isDarkSurface
                    ? 'ios-glass-tile text-slate-200'
                    : 'ios-glass-tile text-[#4A3E2D]'
                  : isDarkSurface
                    ? 'bg-[#222228] text-zinc-300 border border-zinc-700 hover:bg-[#2A2A32]'
                    : 'bg-[#F2EBDC] text-[#554939] hover:bg-[#EAE0CE] border border-[#DDD0B7]'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div
        className={`w-full border rounded-2xl p-5 text-center shadow-xs mb-6 relative ${
          themeMode === 'glass'
            ? 'themed-card'
            : themeMode === 'dark'
              ? 'bg-[#1D1D22] border-zinc-800'
              : themeMode === 'white'
                ? 'bg-white border-slate-200'
                : 'bg-[#FAF5EA] border-2 border-[#D8C9AA]'
        }`}
      >
        <span className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${isDarkSurface ? 'text-amber-300/80' : 'text-[#8C7A65]'}`}>
          {t.tasbeehCurrentDhikr}
        </span>
        <h3 className={`text-xl sm:text-2xl font-bold font-quran leading-relaxed ${isDarkSurface ? 'text-white' : 'text-[#24201D]'}`}>
          {currentDhikr}
        </h3>

        <div
          className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${
            isDarkSurface ? 'border-white/10 text-slate-300' : 'border-[#E8DEC7] text-[#756753]'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span>{t.tasbeehTarget}</span>
            {[33, 100, 0].map(targetVal => (
              <button
                key={targetVal}
                onClick={() => setTarget(targetVal)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                  target === targetVal
                    ? themeMode === 'glass'
                      ? 'bg-amber-400/25 text-amber-200 border border-amber-300/40'
                      : 'bg-[#8C6819] text-white'
                    : isDarkSurface
                      ? 'bg-white/10 text-slate-200 hover:bg-white/15'
                      : 'bg-[#EDE4D0] text-[#554939] hover:bg-[#E5D9C2]'
                }`}
              >
                {targetVal === 0 ? t.tasbeehOpenTarget : targetVal}
              </button>
            ))}
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`flex items-center gap-1 text-xs cursor-pointer ${
              isDarkSurface ? 'text-slate-300 hover:text-amber-300' : 'text-[#756753] hover:text-[#8C6819]'
            }`}
            title={soundEnabled ? t.tasbeehSoundOn : t.tasbeehSilent}
          >
            {soundEnabled ? (
              <Volume2 className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{soundEnabled ? t.tasbeehSoundOn : t.tasbeehSilent}</span>
          </button>
        </div>
      </div>

      <div className="relative my-2">
        <button
          onClick={handleBeadClick}
          className={`w-56 h-56 sm:w-64 sm:h-64 rounded-full border-4 shadow-xl flex flex-col items-center justify-center cursor-pointer select-none transition-transform active:scale-95 group relative ${
            themeMode === 'glass'
              ? 'glass-card-surface border-white/35'
              : isDarkSurface
                ? 'bg-gradient-to-b from-[#27272E] to-[#1A1A20] border-amber-500/40'
                : 'bg-gradient-to-b from-[#F7F1E3] to-[#E9DEC7] border-[#C8B690]'
          }`}
          style={
            themeMode === 'glass'
              ? {
                  boxShadow:
                    '0 18px 40px -8px rgba(0, 0, 0, 0.48), inset 0 2px 10px rgba(255, 255, 255, 0.32)',
                }
              : isDarkSurface
                ? {
                    boxShadow:
                      '0 12px 28px -5px rgba(0, 0, 0, 0.5), inset 0 2px 4px rgba(255, 255, 255, 0.08)',
                  }
                : {
                    boxShadow:
                      '0 10px 25px -5px rgba(60, 45, 20, 0.15), inset 0 2px 4px rgba(255, 255, 255, 0.8)',
                  }
          }
        >
          <div className="absolute inset-3 rounded-full border border-dashed border-[#C59B27]/45 pointer-events-none" />

          <span className={`text-xs font-semibold tracking-wide mb-1 ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7A65]'}`}>
            {t.tasbeehTapHere}
          </span>
          <span
            className={`text-5xl sm:text-6xl font-bold font-mono tracking-tight transition-colors ${
              isDarkSurface
                ? 'text-white group-hover:text-amber-300'
                : 'text-[#2E2820] group-hover:text-[#8C6819]'
            }`}
          >
            {count}
          </span>

          {target > 0 && (
            <div className={`mt-2 text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
              {t.tasbeehCycle}{' '}
              <strong className={`font-mono ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                {cycleCount + 1}
              </strong>
              <span className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#A1927D]'}`}>
                {' '}({count % target} / {target})
              </span>
            </div>
          )}
        </button>
      </div>

      {target > 0 && (
        <div className="w-full max-w-xs mt-4">
          <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkSurface ? 'bg-white/15' : 'bg-[#E6DCC6]'}`}>
            <div
              className="h-full bg-gradient-to-l from-[#B8860B] to-[#D4AF37] transition-all duration-200 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="w-full max-w-md mt-6 grid grid-cols-2 gap-3">
        <button
          onClick={handleResetCurrent}
          className={`flex items-center justify-center gap-1.5 p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
            themeMode === 'glass'
              ? 'ios-glass-tile text-slate-100'
              : isDarkSurface
                ? 'bg-[#222228] hover:bg-[#2A2A32] border-zinc-700 text-slate-200'
                : 'bg-[#F2EBDC] hover:bg-[#EAE0CE] border-[#DDD0B7] text-[#554939]'
          }`}
        >
          <RotateCcw className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
          <span>{t.tasbeehResetCycle}</span>
        </button>

        <div
          className={`flex items-center justify-between p-3 border rounded-xl text-xs ${
            themeMode === 'glass'
              ? 'themed-subcard'
              : isDarkSurface
                ? 'bg-[#1D1D22] border-zinc-800'
                : 'bg-white border-[#E3D9C3]'
          }`}
        >
          <div>
            <span className={`text-[10px] block ${isDarkSurface ? 'text-slate-400' : 'text-[#8C7D6B]'}`}>
              {t.tasbeehTotal}
            </span>
            <span className={`font-bold font-mono text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
              {totalCount}
            </span>
          </div>
          <button
            onClick={handleResetTotal}
            className={`text-[10px] underline cursor-pointer ${
              isDarkSurface ? 'text-slate-400 hover:text-red-400' : 'text-[#A69784] hover:text-red-700'
            }`}
            title={t.tasbeehResetBtn}
          >
            {t.tasbeehResetBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
