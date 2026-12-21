import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, Share2, Copy, Check, Palette } from 'lucide-react';
import { Ayah, toArabicNumerals } from '../data/quranAyahs';
import { useTheme } from '../context/ThemeContext';

interface QuoteCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAyah?: Ayah | null;
  defaultSurahName: string;
  defaultPage: number;
}

type CardTheme = 'parchment' | 'midnight' | 'emerald' | 'obsidian';

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({
  isOpen,
  onClose,
  initialAyah,
  defaultSurahName,
  defaultPage,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [ayahText, setAyahText] = useState(
    initialAyah ? initialAyah.text : 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ'
  );
  const [surahName, setSurahName] = useState(
    initialAyah ? initialAyah.surahName : defaultSurahName || 'الرعد'
  );
  const [ayahNumber, setAyahNumber] = useState<number>(
    initialAyah ? initialAyah.numberInSurah : 28
  );
  const [theme, setTheme] = useState<CardTheme>('parchment');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Sync displayed ayah every time the modal opens with a new selection
  useEffect(() => {
    if (isOpen) {
      if (initialAyah) {
        setAyahText(initialAyah.text);
        setSurahName(initialAyah.surahName || defaultSurahName || 'الرعد');
        setAyahNumber(initialAyah.numberInSurah);
      } else {
        setAyahText('أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ');
        setSurahName('الرعد');
        setAyahNumber(28);
      }
      setCopied(false);
    }
  }, [isOpen, initialAyah, defaultSurahName]);

  if (!isOpen) return null;

  const themes: Record<CardTheme, { name: string; bgGradient: string; cardBg: string; text: string; accent: string; border: string }> = {
    parchment: {
      name: 'مخطوطة ورقية مذهبة',
      bgGradient: 'from-[#FAF6EE] to-[#EFE3C9]',
      cardBg: '#FAF6EE',
      text: '#2A2218',
      accent: '#C59B27',
      border: '#D8C7A3',
    },
    midnight: {
      name: 'كحلي ملكي وذهب',
      bgGradient: 'from-[#0F172A] to-[#1E293B]',
      cardBg: '#0F172A',
      text: '#F8FAFC',
      accent: '#F59E0B',
      border: '#334155',
    },
    emerald: {
      name: 'زمرد أندلسي',
      bgGradient: 'from-[#064E3B] to-[#022C22]',
      cardBg: '#064E3B',
      text: '#ECFDF5',
      accent: '#FDE047',
      border: '#047857',
    },
    obsidian: {
      name: 'عقيق أسود فاخر',
      bgGradient: 'from-[#18181B] to-[#09090B]',
      cardBg: '#18181B',
      text: '#FAFAFA',
      accent: '#EAB308',
      border: '#27272A',
    },
  };

  const currentTheme = themes[theme];

  // Draw and download as image using Canvas
  const handleDownloadImage = () => {
    setIsGenerating(true);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350; // 4:5 Instagram / WhatsApp Story format
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsGenerating(false);
      return;
    }

    // Background fill
    if (theme === 'parchment') {
      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, '#FAF6EE');
      grad.addColorStop(0.5, '#F5EDE0');
      grad.addColorStop(1, '#ECE0C8');
      ctx.fillStyle = grad;
    } else if (theme === 'midnight') {
      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
    } else if (theme === 'emerald') {
      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, '#064E3B');
      grad.addColorStop(1, '#022C22');
      ctx.fillStyle = grad;
    } else {
      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, '#1C1917');
      grad.addColorStop(1, '#0C0A09');
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, 1080, 1350);

    // Decorative Borders
    ctx.lineWidth = 4;
    ctx.strokeStyle = theme === 'parchment' ? '#C59B27' : '#F59E0B';
    ctx.strokeRect(60, 60, 960, 1230);

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = theme === 'parchment' ? '#D6C096' : '#94A3B8';
    ctx.strokeRect(75, 75, 930, 1200);

    // Top Header
    ctx.font = 'bold 36px "Amiri", serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = theme === 'parchment' ? '#8C6819' : '#FDE047';
    ctx.fillText('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 540, 180);

    // Text Wrapping for Ayah
    ctx.font = 'normal 46px "Amiri Quran", "Amiri", serif';
    ctx.fillStyle = theme === 'parchment' ? '#24201D' : '#F8FAFC';
    ctx.direction = 'rtl';

    const words = ayahText.split(' ');
    let line = '';
    const lines: string[] = [];
    const maxWidth = 800;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line);

    const lineHeight = 80;
    const totalTextHeight = lines.length * lineHeight;
    let startY = 620 - (totalTextHeight / 2);

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 540, startY + (i * lineHeight));
    }

    // Ayah Number Cartouche
    const cartoucheY = startY + (lines.length * lineHeight) + 60;
    ctx.font = 'bold 38px "Amiri", serif';
    ctx.fillStyle = theme === 'parchment' ? '#C59B27' : '#F59E0B';
    ctx.fillText(`﴿ ${toArabicNumerals(ayahNumber)} ﴾`, 540, cartoucheY);

    // Surah reference
    ctx.font = 'bold 34px "Amiri", serif';
    ctx.fillStyle = theme === 'parchment' ? '#6B5E4C' : '#CBD5E1';
    ctx.fillText(`سورة ${surahName}`, 540, cartoucheY + 80);

    // App Branding Footer
    ctx.font = '24px sans-serif';
    ctx.fillStyle = theme === 'parchment' ? '#998973' : '#64748B';
    ctx.fillText('تطبيق النور والفرقان · Al-Noor Quran', 540, 1220);

    // Generate blob and trigger download
    canvas.toBlob((blob) => {
      if (!blob) {
        setIsGenerating(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ayah-${surahName}-${ayahNumber}.png`;
      a.click();
      URL.revokeObjectURL(url);
      setIsGenerating(false);
    }, 'image/png');
  };

  const handleShare = async () => {
    const shareText = `﴿ ${ayahText} ﴾\n[سورة ${surahName} - آية ${ayahNumber}]\n\nعبر تطبيق النور والفرقان`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `سورة ${surahName}`,
          text: shareText,
        });
      } catch (err) {
        console.warn('Share error:', err);
      }
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyText = async () => {
    const fullText = `﴿ ${ayahText} ﴾ [سورة ${surahName} - آية ${ayahNumber}]`;
    try {
      await navigator.clipboard.writeText(fullText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const modalContent = (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="مشاركة الآية كبطاقة تصميم"
    >
      <div
        className={`w-full max-w-lg max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-right border transition-all ${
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
                isDarkSurface
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : 'bg-[#EADBBB] text-[#8C6819]'
              }`}
            >
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                مشاركة الآية كبطاقة تصميم
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                صمم بطاقة قرآنية للمشاركة على واتساب أو الشبكات (صفحة {defaultPage})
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
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Card Preview */}
          <div className="flex justify-center">
            <div
              className={`w-full max-w-[340px] aspect-[4/5] rounded-xl p-5 shadow-lg border-2 flex flex-col justify-between text-center transition-all duration-300 relative overflow-hidden bg-gradient-to-b ${currentTheme.bgGradient}`}
              style={{ borderColor: currentTheme.accent }}
            >
              {/* Inner Decorative Border */}
              <div
                className="absolute inset-2 border rounded-lg pointer-events-none opacity-40"
                style={{ borderColor: currentTheme.accent }}
              />

              {/* Card Header */}
              <div className="pt-2 z-10">
                <p
                  className="font-amiri text-xs font-bold"
                  style={{ color: currentTheme.accent }}
                >
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              </div>

              {/* Ayah Verse */}
              <div className="my-auto py-2 px-2 z-10">
                <p
                  className="font-quran text-lg sm:text-xl leading-relaxed select-text"
                  style={{ color: currentTheme.text }}
                >
                  « {ayahText} »
                </p>
                <div
                  className="mt-3 font-amiri text-sm font-bold"
                  style={{ color: currentTheme.accent }}
                >
                  ﴿ {toArabicNumerals(ayahNumber)} ﴾
                </div>
              </div>

              {/* Card Footer */}
              <div className="pb-1 z-10 border-t pt-2 border-white/10">
                <p
                  className="font-amiri text-xs font-semibold"
                  style={{ color: currentTheme.accent }}
                >
                  سورة {surahName}
                </p>
                <p className="text-[9px] opacity-60 mt-0.5" style={{ color: currentTheme.text }}>
                  تطبيق النور والفرقان
                </p>
              </div>
            </div>
          </div>

          {/* Theme Selector */}
          <div>
            <label className={`text-xs font-bold block mb-1.5 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
              اختر مظهر البطاقة:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(themes) as CardTheme[]).map((tKey) => {
                const t = themes[tKey];
                return (
                  <button
                    key={tKey}
                    onClick={() => setTheme(tKey)}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer text-xs font-medium ${
                      theme === tKey
                        ? isDarkSurface
                          ? 'border-amber-300/60 bg-amber-400/20 text-amber-200 font-bold'
                          : 'border-[#8C6819] bg-[#F1E7CF] text-[#8C6819] font-bold shadow-2xs'
                        : isDarkSurface
                          ? 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/14'
                          : 'border-[#DFCFA8] bg-white text-[#5E5242] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Editor */}
          <div>
            <label className={`text-xs font-bold block mb-1 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
              نص الآية الكريمة:
            </label>
            <textarea
              value={ayahText}
              onChange={(e) => setAyahText(e.target.value)}
              rows={3}
              className="w-full text-xs sm:text-sm p-2.5 border rounded-xl font-quran leading-relaxed themed-input focus:outline-hidden focus:ring-1 focus:ring-[#8C6819]"
            />
          </div>

          {/* Actions */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <button
              onClick={handleDownloadImage}
              disabled={isGenerating}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer ${
                themeMode === 'glass'
                  ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                  : 'bg-[#8C6819] hover:bg-[#725310]'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{isGenerating ? 'جاري التحميل...' : 'حفظ كصورة'}</span>
            </button>

            <button
              onClick={handleShare}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 border text-xs font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer ${
                isDarkSurface
                  ? 'bg-white/10 hover:bg-white/16 border-white/20 text-slate-100'
                  : 'bg-[#FAF7F2] hover:bg-white border-[#D5C7AA] text-[#3D3325]'
              }`}
            >
              <Share2 className={`w-4 h-4 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`} />
              <span>مشاركة</span>
            </button>

            <button
              onClick={handleCopyText}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 border text-xs font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer ${
                isDarkSurface
                  ? 'bg-white/10 hover:bg-white/16 border-white/20 text-slate-100'
                  : 'bg-[#FAF7F2] hover:bg-white border-[#D5C7AA] text-[#3D3325]'
              }`}
            >
              {copied ? (
                <>
                  <Check className={`w-4 h-4 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-600'}`} />
                  <span className={`font-bold ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-700'}`}>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className={`w-4 h-4 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`} />
                  <span>نسخ النص</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
