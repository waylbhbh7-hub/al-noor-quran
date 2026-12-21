import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'navbar' | 'card' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'navbar',
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t, dir } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 rounded-xl border border-emerald-500/20">
          <CheckCircle className="w-4 h-4" />
          <span>التطبيق مثبت ويعمل كبرنامج مستقل على جهازك</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      {variant === 'navbar' && (
        <button
          onClick={handleClick}
          title={t.installCardBtn}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#8C6819] to-[#B38520] hover:from-[#A0771D] hover:to-[#C99625] text-white text-xs font-medium shadow-sm transition active:scale-95 cursor-pointer ${className}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.installApp}</span>
          <span className="sm:hidden">{t.installShort}</span>
        </button>
      )}

      {variant === 'card' && (
        <button
          onClick={handleClick}
          className={`w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#8C6819] to-[#B38520] hover:from-[#A0771D] hover:to-[#C99625] text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer ${className}`}
        >
          <Download className="w-4 h-4" />
          <span>{t.installCardBtn}</span>
        </button>
      )}

      {variant === 'compact' && (
        <button
          onClick={handleClick}
          className={`p-2 rounded-xl transition cursor-pointer ${
            isGlassActive
              ? 'ios-glass-tile text-[#8C6819] dark:text-amber-200'
              : 'bg-[#FAF5E8] dark:bg-[#282117] text-[#8C6819] dark:text-[#D4AF37] hover:bg-[#EAE1CF]'
          } ${className}`}
          title={t.installApp}
        >
          <Download className="w-4 h-4" />
        </button>
      )}

      {showIOSModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
          dir={dir}
          onClick={() => setShowIOSModal(false)}
        >
          <div
            className={`w-full max-w-sm rounded-3xl p-5 border shadow-2xl transition-all ${
              isGlassActive
                ? 'ios-glass-sheet'
                : isDarkSurface
                  ? 'bg-[#1C1C22] border-zinc-700 text-slate-100'
                  : 'bg-[#FAF7F2] border-[#D4AF37]/50 text-[#24201D]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between pb-3 border-b ${isDarkSurface ? 'border-white/15' : 'border-[#E8DFC8]'}`}>
              <div className={`flex items-center gap-2 text-sm font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                <Smartphone className="w-4 h-4" />
                <span>طريقة تثبيت التطبيق على جهازك</span>
              </div>
              <button
                onClick={() => setShowIOSModal(false)}
                className={`p-1 rounded-full cursor-pointer ${isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`py-4 space-y-3 text-xs leading-relaxed ${isDarkSurface ? 'text-slate-200' : 'text-[#2E2820]'}`}>
              <div className="p-3 rounded-xl border themed-subcard space-y-2">
                <div className={`font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                  لهواتف آيفون وآيباد (Safari):
                </div>
                <p>1. اضغط على زر <strong>المشاركة (Share)</strong> أسفل الشاشة.</p>
                <p>2. اختر <strong>«إضافة إلى الصفحة الرئيسية» (Add to Home Screen)</strong>.</p>
                <p>3. اضغط «إضافة»، وسيتحول التطبيق لبرنامج مستقل أوفلاين!</p>
              </div>

              <div className="p-3 rounded-xl border themed-subcard space-y-2">
                <div className={`font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                  لهواتف أندرويد والكمبيوتر (Chrome / Edge):
                </div>
                <p>1. اضغط على القائمة (ثلاث نقاط) بأعلى المتصفح.</p>
                <p>2. اختر <strong>«تثبيت التطبيق» (Install App)</strong>.</p>
              </div>
            </div>

            <button
              onClick={() => setShowIOSModal(false)}
              className={`w-full py-2.5 rounded-xl text-white text-xs font-bold transition cursor-pointer ${
                themeMode === 'glass'
                  ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                  : 'bg-[#8C6819] hover:bg-[#725414]'
              }`}
            >
              حسناً، فهمت ذلك
            </button>
          </div>
        </div>
      )}
    </>
  );
};
