import React, { useEffect, useState } from 'react';
import { X, Clock, Target, CheckCircle2, RotateCcw, Award } from 'lucide-react';
import { KhatmahPlan } from '../types';
import {
  loadKhatmahPlan,
  saveKhatmahPlan,
  calculateKhatmahStats,
  calculateKhatmahSchedule,
  completeCurrentKhatmah,
} from '../utils/khatmah';
import { useTheme } from '../context/ThemeContext';

interface KhatmahPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  onPageSelect: (page: number) => void;
}

export const KhatmahPlannerModal: React.FC<KhatmahPlannerModalProps> = ({
  isOpen,
  onClose,
  currentPage,
  onPageSelect,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [plan, setPlan] = useState<KhatmahPlan>(() => loadKhatmahPlan());
  const [customDays, setCustomDays] = useState<number>(plan.totalDays);
  const [activePreset, setActivePreset] = useState<number>(plan.totalDays);
  const [reminderTime, setReminderTime] = useState<string>('20:00');
  const [isReminderEnabled, setIsReminderEnabled] = useState<boolean>(true);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const latest = loadKhatmahPlan();
      setPlan(latest);
      setCustomDays(latest.totalDays);
      setActivePreset([15, 30, 45, 60].includes(latest.totalDays) ? latest.totalDays : 0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const stats = calculateKhatmahStats({ ...plan, currentPage });
  const previewSchedule = calculateKhatmahSchedule(customDays);

  const handlePresetSelect = (days: number) => {
    setActivePreset(days);
    setCustomDays(days);
  };

  const handleSavePlan = () => {
    const safeDays = Math.max(1, Math.min(365, customDays));
    const schedule = calculateKhatmahSchedule(safeDays);
    const updated: KhatmahPlan = {
      ...plan,
      totalDays: safeDays,
      targetPagesPerDay: schedule.roundedPagesPerDay,
      currentPage,
    };
    saveKhatmahPlan(updated);
    setPlan(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleCompleteKhatmah = () => {
    if (window.confirm('هل أتممت قراءة القرآن الكريم كاملاً وتريد تسجيل هذه الختمة وبدء ختمة جديدة؟')) {
      const updated = completeCurrentKhatmah();
      setPlan(updated);
      onPageSelect(1);
    }
  };

  const handleResetKhatmah = () => {
    if (window.confirm('هل تريد بدء ختمة جديدة من الصفحة الأولى؟')) {
      const newPlan: KhatmahPlan = {
        ...plan,
        startDate: new Date().toISOString(),
        currentPage: 1,
        readPages: [],
        hasCompletedCurrentCycle: false,
      };
      saveKhatmahPlan(newPlan);
      setPlan(newPlan);
      onPageSelect(1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-right border ${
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
                : 'bg-[#F4EEDF] border-[#E3D9C3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isDarkSurface ? 'bg-amber-400/20 text-amber-300' : 'bg-[#EADBBB] text-[#8C6819]'
              }`}
            >
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                مخطط الختمة المخصص
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                حدد مدة الختمة واحسب وردك اليومي بسهولة
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full cursor-pointer ${
              isDarkSurface ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-[#786C5A] hover:text-[#2E2820] hover:bg-[#EBE2CF]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className={`p-5 overflow-y-auto space-y-5 text-xs sm:text-sm ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
          <div
            className={`p-4 border rounded-2xl shadow-xs ${
              themeMode === 'glass'
                ? 'themed-card'
                : isDarkSurface
                  ? 'bg-[#24242B] border-zinc-700'
                  : 'bg-gradient-to-br from-[#FAF5EA] to-[#F2E8D2] border-[#DFCFA8]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                تقدم الختمة الحالية
              </span>
              <span className={`font-mono font-bold text-base ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                {stats.progressPercent}%
              </span>
            </div>

            <div className={`w-full h-2.5 rounded-full overflow-hidden mb-3 ${isDarkSurface ? 'bg-white/15' : 'bg-[#E2D4B7]'}`}>
              <div
                className="h-full bg-gradient-to-l from-[#B8860B] to-[#D4AF37] transition-all duration-300 rounded-full"
                style={{ width: `${stats.progressPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className={`p-2 rounded-xl border ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-zinc-900/60 border-zinc-700' : 'bg-white/70 border-[#E3D7BD]'}`}>
                <span className={`text-[10px] block ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>الصفحة الحالية</span>
                <span className={`font-bold font-mono text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>{currentPage}</span>
                <span className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#998A75]'}`}> من 604</span>
              </div>
              <div className={`p-2 rounded-xl border ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-zinc-900/60 border-zinc-700' : 'bg-white/70 border-[#E3D7BD]'}`}>
                <span className={`text-[10px] block ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>المتبقي للختم</span>
                <span className={`font-bold font-mono text-sm ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>{stats.pagesRemaining}</span>
                <span className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#998A75]'}`}> صفحة</span>
              </div>
              <div className={`p-2 rounded-xl border ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-zinc-900/60 border-zinc-700' : 'bg-white/70 border-[#E3D7BD]'}`}>
                <span className={`text-[10px] block ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>الختمات المكتملة</span>
                <span className={`font-bold font-mono text-sm ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-800'}`}>{plan.completedKhatmahs}</span>
                <span className={`text-[10px] ${isDarkSurface ? 'text-slate-400' : 'text-[#998A75]'}`}> ختمة</span>
              </div>
            </div>
            {stats.readPagesCount > 0 && (
              <p className={`text-[11px] mt-2.5 text-center ${isDarkSurface ? 'text-slate-300' : 'text-[#6E604E]'}`}>
                تم تسجيل قراءة <span className="font-bold font-mono">{stats.readPagesCount}</span> صفحة من أصل 604 في هذه الختمة.
              </p>
            )}
            {currentPage >= 604 && (
              <button
                type="button"
                onClick={handleCompleteKhatmah}
                className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>تأكيد إتمام الختمة وتسجيلها (+1)</span>
              </button>
            )}
          </div>

          <div>
            <label className={`font-bold block mb-2 ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
              في كم يوماً ترغب بختم القرآن الكريم؟
            </label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[15, 30, 45, 60].map(days => (
                <button
                  key={days}
                  type="button"
                  onClick={() => handlePresetSelect(days)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                    activePreset === days && customDays === days
                      ? themeMode === 'glass'
                        ? 'bg-amber-400/25 text-amber-100 border-amber-300/50'
                        : 'bg-[#8C6819] text-white border-[#8C6819]'
                      : themeMode === 'glass'
                        ? 'ios-glass-tile text-slate-200'
                        : isDarkSurface
                          ? 'bg-zinc-800 text-slate-200 border-zinc-700 hover:bg-zinc-700'
                          : 'bg-white text-[#4D4030] border-[#D5C7AA] hover:bg-[#F2EBDC]'
                  }`}
                >
                  {days} يوماً
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>أو حدد عدداً مخصصاً:</span>
              <input
                type="number"
                min="3"
                max="365"
                value={customDays}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (val >= 1) {
                    setCustomDays(val);
                    setActivePreset(0);
                  }
                }}
                className={`w-20 px-2.5 py-1.5 border rounded-lg text-center font-bold text-xs focus:outline-hidden ${
                  themeMode === 'glass'
                    ? 'themed-input'
                    : isDarkSurface
                      ? 'bg-zinc-800 border-zinc-700 text-white'
                      : 'bg-white border-[#D5C7AA] text-[#2E2820]'
                }`}
              />
              <span className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>يوماً</span>
            </div>
          </div>

          <div
            className={`p-4 border rounded-2xl space-y-2 ${
              themeMode === 'glass'
                ? 'themed-subcard'
                : isDarkSurface
                  ? 'bg-[#24242B] border-zinc-700'
                  : 'bg-white border-[#E3D9C3]'
            }`}
          >
            <h4 className={`font-bold text-xs ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
              الحسبة اليومية للختمة المقترحة:
            </h4>
            <div className={`flex items-center justify-between text-xs py-1 border-b ${isDarkSurface ? 'border-white/10' : 'border-[#F0E6D0]'}`}>
              <span className={isDarkSurface ? 'text-slate-300' : 'text-[#6E604E]'}>المعدل اليومي المطلوب:</span>
              <span className={`font-bold font-mono text-sm ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                {previewSchedule.roundedPagesPerDay} صفحة يومياً
                {previewSchedule.remainderPagesTotal > 0 && previewSchedule.basePagesPerPrayer > 0 && (
                  <span className={`text-[10px] font-normal mr-1 ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>
                    (≈ {previewSchedule.exactPagesPerDay.toFixed(1)})
                  </span>
                )}
              </span>
            </div>
            <div className={`flex items-center justify-between text-xs py-1 border-b ${isDarkSurface ? 'border-white/10' : 'border-[#F0E6D0]'}`}>
              <span className={isDarkSurface ? 'text-slate-300' : 'text-[#6E604E]'}>المعدل بعد كل صلاة مكتوبة:</span>
              <span className={`font-bold font-mono text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                {previewSchedule.basePagesPerPrayer > 0
                  ? `${previewSchedule.basePagesPerPrayer} صفحات بعد كل صلاة`
                  : `≈ ${previewSchedule.exactPagesPerPrayer.toFixed(1)} صفحة بعد كل صلاة`}
              </span>
            </div>
            <p className={`text-[11px] pt-1 leading-relaxed ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7A65]'}`}>
              {previewSchedule.summaryText}
            </p>
          </div>

          <div
            className={`p-3.5 border rounded-2xl flex items-center justify-between gap-3 ${
              themeMode === 'glass'
                ? 'themed-subcard'
                : isDarkSurface
                  ? 'bg-[#24242B] border-zinc-700'
                  : 'bg-[#FAF5EA] border-[#E0D4BA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock className={`w-4 h-4 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
              <div>
                <p className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#3D3325]'}`}>
                  التذكير الذكي بالورد اليومي
                </p>
                <p className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  تنبيه هادئ لمتابعة ورد اليوم
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className={`border rounded-lg px-2 py-1 text-xs font-mono ${
                  themeMode === 'glass'
                    ? 'themed-input'
                    : isDarkSurface
                      ? 'bg-zinc-800 border-zinc-700 text-white'
                      : 'bg-white border-[#D5C7AA]'
                }`}
              />
              <input
                type="checkbox"
                checked={isReminderEnabled}
                onChange={(e) => setIsReminderEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#8C6819] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className={`px-5 py-3.5 flex items-center justify-between border-t ${
            themeMode === 'glass'
              ? 'bg-white/[0.06] border-white/15'
              : isDarkSurface
                ? 'bg-white/[0.04] border-zinc-800'
                : 'bg-[#F4EEDF] border-[#E3D9C3]'
          }`}
        >
          <button
            onClick={handleResetKhatmah}
            className={`flex items-center gap-1 text-xs cursor-pointer ${
              isDarkSurface ? 'text-slate-300 hover:text-amber-300' : 'text-[#8C7A65] hover:text-[#8C6819]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>بدء ختمة جديدة</span>
          </button>

          <div className="flex items-center gap-2">
            {savedSuccess && (
              <span className={`text-xs font-semibold flex items-center gap-1 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-800'}`}>
                <CheckCircle2 className="w-4 h-4" /> تم الحفظ!
              </span>
            )}
            <button
              onClick={handleSavePlan}
              className="px-4 py-2 bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              حفظ الخطة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
