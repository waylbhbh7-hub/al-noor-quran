import React, { useEffect, useState } from 'react';
import {
  X,
  Smartphone,
  CheckCircle,
  Share2,
  Copy,
  Sparkles,
  ArrowDownCircle,
  FileCheck,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { APK_FILENAME, APK_VERSION, triggerApkDownload } from '../utils/apkDownload';

interface ApkDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPWAInstall?: () => void;
  downloadAutoStarted?: boolean;
}

export const ApkDownloadModal: React.FC<ApkDownloadModalProps> = ({
  isOpen,
  onClose,
  onOpenPWAInstall,
  downloadAutoStarted = false,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [copied, setCopied] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);

  useEffect(() => {
    if (isOpen && downloadAutoStarted) {
      setDownloadStarted(true);
    } else if (!isOpen) {
      setDownloadStarted(false);
    }
  }, [isOpen, downloadAutoStarted]);

  if (!isOpen) return null;

  const apkUrl = typeof window !== 'undefined' ? `${window.location.origin}/AlNoor-Quran.apk` : '/AlNoor-Quran.apk';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(apkUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `تطبيق مصحف النور | القرآن الكريم كاملاً 604 صفحة بدون إنترنت، أذكار، مواقيت الصلاة، والسبحة الإلكترونية.\n\nحمّل تطبيق الأندرويد بصيغة APK مباشرة من هنا:\n${apkUrl}\n\nإشراف وإدارة فريق تطوير الويب (م. إسلام وائل).`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleDirectDownload = () => {
    setDownloadStarted(true);
    triggerApkDownload();
  };

  const stepCardClass =
    themeMode === 'glass'
      ? 'themed-subcard p-3 rounded-xl border flex items-start gap-2.5'
      : isDarkSurface
        ? 'p-3 rounded-xl bg-[#24242B] border border-zinc-700 flex items-start gap-2.5'
        : 'p-3 rounded-xl bg-white border border-[#E8DFC8] flex items-start gap-2.5';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl border shadow-2xl p-5 sm:p-6 ${
          isGlassActive
            ? 'ios-glass-sheet'
            : isDarkSurface
              ? 'bg-[#1C1C22] border-zinc-700 text-slate-100'
              : 'bg-[#FAF7F2] border-[#D4AF37]/50 text-[#24201D]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between pb-4 border-b ${isDarkSurface ? 'border-white/15' : 'border-[#E8DFC8]'}`}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8C6819] to-[#D4AF37] text-white flex items-center justify-center shadow-lg">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`text-base sm:text-lg font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                  تحميل تطبيق أندرويد (ملف APK)
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                  v{APK_VERSION}
                </span>
              </div>
              <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                تنزيل مباشر وتثبيت حر على هواتف أندرويد بدون متجر وبدون إنترنت
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-xl transition cursor-pointer ${
              isDarkSurface ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-gray-500 hover:text-gray-800 hover:bg-black/5'
            }`}
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Highlight Card */}
        <div
          className={`mt-4 p-4 rounded-2xl border shadow-inner ${
            themeMode === 'glass'
              ? 'themed-card'
              : isDarkSurface
                ? 'bg-[#24242B] border-amber-500/30'
                : 'bg-gradient-to-br from-[#F5EEDD] to-[#ECE1C9] border-[#D4AF37]/40'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              ملف حزمة التثبيت الرسمية للأندرويد
            </span>
            <span className={`text-[11px] font-mono font-semibold ${isDarkSurface ? 'text-slate-200' : 'text-[#5A4D3B]'}`}>
              AlNoor-Quran.apk
            </span>
          </div>

          <p className={`text-xs leading-relaxed mb-4 ${isDarkSurface ? 'text-slate-200' : 'text-[#524433]'}`}>
            حمّل النسخة الكاملة لهاتفك المحمول مباشرة بصيغة <strong>APK</strong> الرسمية والموقعة رقمياً بأحدث حزم أندرويد. تحتوي الحزمة على كافة صفحات القرآن الـ 604، الأذكار، ومواقيت الصلاة دون أي استهلاك للإنترنت وتثبت بنجاح تام على كافة أجهزة أندرويد.
          </p>

          <button
            onClick={handleDirectDownload}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#8C6819] via-[#B38520] to-[#8C6819] hover:from-[#A0771D] hover:to-[#B38520] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2.5 transition active:scale-98 cursor-pointer"
          >
            <ArrowDownCircle className="w-5 h-5" />
            <span>تنزيل ملف الـ APK الآن (تحميل فوري)</span>
          </button>

          {downloadStarted && (
            <div className="mt-2.5 flex items-center justify-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-500/15 p-2 rounded-xl border border-emerald-400/30">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>بدأ تنزيل {APK_FILENAME} تلقائياً! تفقّد شريط الإشعارات بهاتفك.</span>
            </div>
          )}
        </div>

        {/* App specs pills */}
        <div className="grid grid-cols-3 gap-2 mt-3 text-center">
          <div className={`p-2.5 rounded-xl border ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E8DFC8]'}`}>
            <div className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>النسخة</div>
            <div className={`text-xs font-bold mt-0.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>v{APK_VERSION}</div>
          </div>
          <div className={`p-2.5 rounded-xl border ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E8DFC8]'}`}>
            <div className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>النظام المطلوب</div>
            <div className={`text-xs font-bold mt-0.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>Android 5.0+</div>
          </div>
          <div className={`p-2.5 rounded-xl border ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E8DFC8]'}`}>
            <div className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>الاتصال</div>
            <div className={`text-xs font-bold mt-0.5 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-600'}`}>100% أوفلاين</div>
          </div>
        </div>

        {/* Step-by-Step Installation Guide */}
        <div className="mt-5">
          <h3 className={`text-xs font-bold flex items-center gap-1.5 mb-2.5 ${isDarkSurface ? 'text-amber-200' : 'text-[#2A241C]'}`}>
            <FileCheck className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            طريقة تثبيت ملف الـ APK على هاتف أندرويد (خطوات سهلة):
          </h3>

          <div className="space-y-2 text-xs">
            <div className={stepCardClass}>
              <span className="w-5 h-5 rounded-full bg-[#8C6819] text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                1
              </span>
              <div>
                <div className={`font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>تنزيل الملف</div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  اضغط على زر التنزيل بالأعلى ليتم حفظ ملف <code className="px-1 py-0.5 rounded bg-white/10 font-mono">AlNoor-Quran.apk</code> في مجلد التنزيلات.
                </div>
              </div>
            </div>

            <div className={stepCardClass}>
              <span className="w-5 h-5 rounded-full bg-[#8C6819] text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                2
              </span>
              <div>
                <div className={`font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>فتح الملف بعد التنزيل</div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  اسحب شريط الإشعارات من أعلى الشاشة واضغط على إشعار «اكتمل التنزيل»، أو افتح تطبيق «ملفاتي» أو Downloads واضغط على الملف.
                </div>
              </div>
            </div>

            <div className={stepCardClass}>
              <span className="w-5 h-5 rounded-full bg-[#8C6819] text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                3
              </span>
              <div>
                <div className={`font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>السماح بالتثبيت من مصادر غير معروفة</div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  إذا ظهرت لك رسالة أمان، اضغط على <strong>«الإعدادات» (Settings)</strong> ثم فعّل خيار <strong>«السماح بتثبيت التطبيقات من هذا المصدر» (Allow from this source)</strong>.
                </div>
              </div>
            </div>

            <div className={stepCardClass}>
              <span className="w-5 h-5 rounded-full bg-[#8C6819] text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                4
              </span>
              <div>
                <div className={`font-bold ${isDarkSurface ? 'text-white' : 'text-[#2A241C]'}`}>الضغط على «تثبيت» (Install)</div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  اضغط على زر <strong>«تثبيت»</strong> ثم <strong>«فتح»</strong>، وستجد أيقونة مصحف النور قد ظهرت على شاشتك الرئيسية لتعمل دائماً بدون نت!
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Share & Link Actions */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={handleCopyLink}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
              themeMode === 'glass'
                ? 'ios-glass-tile text-white'
                : isDarkSurface
                  ? 'bg-[#24242B] border-zinc-700 text-slate-100 hover:border-amber-400'
                  : 'bg-white border-[#E8DFC8] hover:border-[#8C6819]'
            }`}
          >
            <Copy className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <span>{copied ? 'تم نسخ رابط الـ APK!' : 'نسخ رابط التنزيل المباشر'}</span>
          </button>

          <button
            onClick={handleWhatsAppShare}
            className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
          >
            <Share2 className="w-4 h-4" />
            <span>مشاركة ملف الـ APK عبر واتساب</span>
          </button>
        </div>

        {/* Alternative: PWA Install option */}
        <div className={`mt-4 pt-4 border-t flex items-center justify-between text-xs ${isDarkSurface ? 'border-white/15' : 'border-[#E8DFC8]'}`}>
          <span className={isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}>
            تريد التثبيت الفوري بلمسة واحدة بدون تحميل ملفات؟
          </span>
          <button
            onClick={() => {
              onClose();
              if (onOpenPWAInstall) onOpenPWAInstall();
            }}
            className={`font-bold hover:underline cursor-pointer ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}
          >
            استخدم تثبيت الـ PWA
          </button>
        </div>

        {/* Developer attribution note */}
        <div className={`mt-4 text-center text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#A6957E]'}`}>
          تطوير وإشراف فريق تطوير الويب (إدارة المهندس إسلام وائل) · مرخص ومجاني 100% لوجه الله تعالى
        </div>
      </div>
    </div>
  );
};
