import React from 'react';
import { X, Moon, Sun, Sliders, Sparkles, Layers } from 'lucide-react';
import { ThemeMode, QuranFont } from '../types';
import { useTheme } from '../context/ThemeContext';

interface ThemeAndFontSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  quranFont: QuranFont;
  onFontChange: (font: QuranFont) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

export const ThemeAndFontSettingsModal: React.FC<ThemeAndFontSettingsModalProps> = ({
  isOpen,
  onClose,
  themeMode,
  onThemeChange,
  quranFont,
  onFontChange,
  fontSize,
  onFontSizeChange,
}) => {
  const { glassMenus, setGlassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-right border transition-all ${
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
                themeMode === 'glass'
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : isDarkSurface
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-[#EADBBB] text-[#8C6819]'
              }`}
            >
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                المظهر والخطوط
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                تخصيص ثيم القراءة ونمط القوائم الزجاجية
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

        {/* Content */}
        <div className={`p-5 overflow-y-auto space-y-5 text-xs sm:text-sm ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
          {/* Theme Palette Selection */}
          <div>
            <label className={`text-xs font-bold block mb-2.5 ${isDarkSurface ? 'text-slate-200' : 'text-[#5A4D3B]'}`}>
              نمط العرض ومظهر الخلفية:
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Liquid Glass Theme */}
              <button
                onClick={() => onThemeChange('glass')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-right transition-all cursor-pointer ${
                  themeMode === 'glass'
                    ? 'border-sky-300 bg-sky-400/20 text-white shadow-sm ring-2 ring-sky-300/30'
                    : isDarkSurface
                      ? 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/12'
                      : 'border-sky-200 bg-gradient-to-br from-slate-800 to-sky-950 text-white hover:opacity-95'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/35 flex items-center justify-center text-sky-200 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs block">زجاجي جلاسكي</span>
                  <span className="text-[10px] text-sky-100/80">آيفون شفاف بالكامل</span>
                </div>
              </button>

              {/* Parchment */}
              <button
                onClick={() => onThemeChange('parchment')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-right transition-all cursor-pointer ${
                  themeMode === 'parchment'
                    ? 'border-[#8C6819] bg-[#F1E8D2] text-[#2E2820] shadow-xs ring-2 ring-[#8C6819]/30'
                    : isDarkSurface
                      ? 'border-white/15 bg-[#EADBBB]/15 text-slate-100 hover:bg-[#EADBBB]/25'
                      : 'border-[#DFCFA8] bg-[#FAF7F2] text-[#2E2820] hover:bg-[#F4EEDF]'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-[#EADBBB] border border-[#C59B27] flex items-center justify-center text-sm shrink-0">
                  📜
                </div>
                <div>
                  <span className="font-bold text-xs block">مخطوطة ورقية</span>
                  <span className={`text-[10px] ${themeMode === 'parchment' || !isDarkSurface ? 'text-[#7A6C58]' : 'text-slate-300'}`}>
                    كلاسيكي دافئ
                  </span>
                </div>
              </button>

              {/* Dark */}
              <button
                onClick={() => onThemeChange('dark')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-right transition-all cursor-pointer ${
                  themeMode === 'dark'
                    ? 'border-[#EAB308] bg-[#18181B] text-white shadow-xs ring-2 ring-[#EAB308]/40'
                    : 'border-[#3F3F46] bg-[#27272A] text-[#E4E4E7] hover:bg-[#18181B]'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-[#18181B] border border-[#EAB308] flex items-center justify-center text-[#EAB308] shrink-0">
                  <Moon className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs block">ليلي فاخر</span>
                  <span className="text-[10px] opacity-75">مريح للعين ليلاً</span>
                </div>
              </button>

              {/* White */}
              <button
                onClick={() => onThemeChange('white')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-right transition-all cursor-pointer ${
                  themeMode === 'white'
                    ? 'border-[#8C6819] bg-white text-[#0F172A] shadow-xs ring-2 ring-[#8C6819]/30'
                    : 'border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-700 shrink-0">
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs block">ناصع ساطع</span>
                  <span className="text-[10px] text-slate-500">وضوح عالي</span>
                </div>
              </button>
            </div>
          </div>

          {/* iPhone Glass Menus Toggle */}
          <div
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
              themeMode === 'glass'
                ? 'bg-white/10 border-white/20'
                : isDarkSurface
                  ? 'bg-white/[0.05] border-white/15'
                  : 'bg-white/75 border-[#DFCFA8]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isDarkSurface ? 'bg-sky-400/20 text-sky-300' : 'bg-[#F0E5CC] text-[#8C6819]'
                }`}
              >
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                  قوائم زجاجية شفافة (نمط آيفون)
                </div>
                <div className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  تأثير iOS Frosted Glass على الأشرطة والقوائم
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={glassMenus}
              onClick={() => setGlassMenus(!glassMenus)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer relative shrink-0 ${
                glassMenus
                  ? 'bg-emerald-500'
                  : isDarkSurface
                    ? 'bg-white/20'
                    : 'bg-[#D5C7AA]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  glassMenus ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Quran Font Family */}
          <div>
            <label className={`text-xs font-bold block mb-2 ${isDarkSurface ? 'text-slate-200' : 'text-[#5A4D3B]'}`}>
              نوع خط المصحف الشريف:
            </label>
            <div className="space-y-2">
              <button
                onClick={() => onFontChange('amiri-quran')}
                className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  quranFont === 'amiri-quran'
                    ? isDarkSurface
                      ? 'border-amber-300/60 bg-amber-400/18 text-amber-200 font-bold'
                      : 'border-[#8C6819] bg-[#F4ECDA] text-[#8C6819] font-bold'
                    : isDarkSurface
                      ? 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/12'
                      : 'border-[#DFCFA8] bg-white text-[#4A3F32] hover:bg-[#FAF6EE]'
                }`}
              >
                <span className="font-quran text-base">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</span>
                <span className={`text-xs font-sans ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  الرسم العثماني
                </span>
              </button>

              <button
                onClick={() => onFontChange('noto-naskh')}
                className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  quranFont === 'noto-naskh'
                    ? isDarkSurface
                      ? 'border-amber-300/60 bg-amber-400/18 text-amber-200 font-bold'
                      : 'border-[#8C6819] bg-[#F4ECDA] text-[#8C6819] font-bold'
                    : isDarkSurface
                      ? 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/12'
                      : 'border-[#DFCFA8] bg-white text-[#4A3F32] hover:bg-[#FAF6EE]'
                }`}
              >
                <span className="font-naskh text-base">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</span>
                <span className={`text-xs font-sans ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  خط النسخ الواضح
                </span>
              </button>

              <button
                onClick={() => onFontChange('tajawal')}
                className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  quranFont === 'tajawal'
                    ? isDarkSurface
                      ? 'border-amber-300/60 bg-amber-400/18 text-amber-200 font-bold'
                      : 'border-[#8C6819] bg-[#F4ECDA] text-[#8C6819] font-bold'
                    : isDarkSurface
                      ? 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/12'
                      : 'border-[#DFCFA8] bg-white text-[#4A3F32] hover:bg-[#FAF6EE]'
                }`}
              >
                <span className="font-sans text-sm font-semibold">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</span>
                <span className={`text-xs font-sans ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  خط تجوال المعاصر
                </span>
              </button>
            </div>
          </div>

          {/* Font Size Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`text-xs font-bold ${isDarkSurface ? 'text-slate-200' : 'text-[#5A4D3B]'}`}>
                حجم خط الآيات:
              </label>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                  isDarkSurface ? 'bg-amber-400/20 text-amber-200' : 'text-[#8C6819] bg-[#F0E6D0]'
                }`}
              >
                {fontSize} بكسل
              </span>
            </div>
            <input
              type="range"
              min="18"
              max="38"
              step="2"
              value={fontSize}
              onChange={(e) => onFontSizeChange(parseInt(e.target.value, 10))}
              className="w-full accent-[#8C6819] cursor-pointer"
            />
            <div className={`flex justify-between text-[10px] mt-1 ${isDarkSurface ? 'text-slate-400' : 'text-[#8C7E6A]'}`}>
              <span>أصغر (18)</span>
              <span>عادي (24)</span>
              <span>كبير (38)</span>
            </div>
          </div>

          <div className={`pt-2 border-t ${isDarkSurface ? 'border-white/15' : 'border-[#E8DFC8]'}`}>
            <button
              onClick={onClose}
              className={`w-full py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                themeMode === 'glass'
                  ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                  : 'bg-[#8C6819] hover:bg-[#725310] text-white'
              }`}
            >
              حفظ وتطبيق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
