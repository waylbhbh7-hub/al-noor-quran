import React, { useState } from 'react';
import { Download, Smartphone, X, CheckCircle, Share, PlusSquare, ArrowUpRight } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { useTheme } from '../context/ThemeContext';

interface PWAInstallBannerProps {
  onOpenApkModal?: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  onOpenApkModal,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [isDismissed, setIsDismissed] = useState(() => {
    return sessionStorage.getItem('alnoor_pwa_banner_dismissed') === 'true';
  });

  // If already running inside standalone app, or dismissed in this session, don't show floating banner
  if (isInstalled || isDismissed) {
    return null;
  }

  // If not installable and not iOS, no banner needed
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('alnoor_pwa_banner_dismissed', 'true');
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <aside
        aria-label="تثبيت التطبيق على جهازك"
        className={`fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 md:max-w-md z-40 p-3.5 rounded-3xl shadow-2xl animate-in slide-in-from-bottom-4 duration-300 border ${
          isGlassActive
            ? 'ios-glass-dock'
            : 'bg-[#1C1814]/95 border-[#D4AF37]/50 text-white'
        }`}
        dir="rtl"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8C6819] to-[#D4AF37] text-white flex items-center justify-center shrink-0 shadow-md">
            <Smartphone className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3
                className={`text-xs font-bold flex items-center gap-1.5 ${
                  isDarkSurface || !isGlassActive ? 'text-[#FCE194]' : 'text-[#8C6819]'
                }`}
              >
                <span>تثبيت مصحف النور كبرنامج وتطبيق</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-normal ${
                    isDarkSurface || !isGlassActive
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-emerald-500/15 text-emerald-700'
                  }`}
                >
                  بدون نت
                </span>
              </h3>
              <button
                onClick={handleDismiss}
                className={`p-1 rounded-lg transition cursor-pointer ${
                  isDarkSurface || !isGlassActive
                    ? 'text-slate-300 hover:text-white'
                    : 'text-[#7A6C58] hover:text-[#2E2820]'
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p
              className={`text-[11px] mt-0.5 leading-snug ${
                isDarkSurface || !isGlassActive ? 'text-slate-200' : 'text-[#5A4D3B]'
              }`}
            >
              حوّل الموقع لبرنامج مستقل على شاشة هاتفك أو حاسوبك يفتح بلمسة واحدة ويعمل 100% أوفلاين.
            </p>

            <div className="mt-2.5 flex items-center flex-wrap gap-2">
              <button
                onClick={handleInstallClick}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#8C6819] to-[#B38520] hover:from-[#A0771D] hover:to-[#C99625] text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تثبيت PWA</span>
              </button>

              {onOpenApkModal && (
                <button
                  onClick={onOpenApkModal}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-bold shadow-md flex items-center gap-1 transition active:scale-95 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>تحميل ملف APK</span>
                </button>
              )}

              <button
                onClick={handleDismiss}
                className={`px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer ${
                  isDarkSurface || !isGlassActive
                    ? 'text-slate-300 hover:text-white hover:bg-white/10'
                    : 'text-[#6B5E4C] hover:text-[#2E2820] hover:bg-black/5'
                }`}
              >
                لاحقاً
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* iOS Installation Instructions Modal */}
      {showIOSModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
          dir="rtl"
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
                <span>تثبيت التطبيق على آيفون / آيباد</span>
              </div>
              <button
                onClick={() => setShowIOSModal(false)}
                className={`p-1 rounded-full cursor-pointer ${isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`py-4 space-y-3 text-xs leading-relaxed ${isDarkSurface ? 'text-slate-200' : 'text-[#2E2820]'}`}>
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl border themed-subcard">
                <div className="w-6 h-6 rounded-full bg-[#8C6819] text-white flex items-center justify-center shrink-0 font-bold text-[11px]">
                  1
                </div>
                <div>
                  <p>
                    اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح سفاري بالأسفل:
                  </p>
                  <div className={`inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[11px] ${isDarkSurface ? 'bg-white/10' : 'bg-black/10'}`}>
                    <Share className="w-3.5 h-3.5" /> زر المشاركة
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl border themed-subcard">
                <div className="w-6 h-6 rounded-full bg-[#8C6819] text-white flex items-center justify-center shrink-0 font-bold text-[11px]">
                  2
                </div>
                <div>
                  <p>
                    مرر لأسفل القائمة واختر <strong>«إضافة إلى الصفحة الرئيسية»</strong>:
                  </p>
                  <div className={`inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[11px] ${isDarkSurface ? 'bg-white/10' : 'bg-black/10'}`}>
                    <PlusSquare className="w-3.5 h-3.5" /> Add to Home Screen
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl border themed-subcard">
                <div className="w-6 h-6 rounded-full bg-[#8C6819] text-white flex items-center justify-center shrink-0 font-bold text-[11px]">
                  3
                </div>
                <div>
                  <p>
                    اضغط على <strong>«إضافة (Add)»</strong> بأعلى الشاشة، وسيظهر التطبيق على شاشتك الرئيسية ويعمل أوفلاين كأي تطبيق أصلي!
                  </p>
                </div>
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
              تم، فهمت ذلك
            </button>
          </div>
        </div>
      )}
    </>
  );
};
