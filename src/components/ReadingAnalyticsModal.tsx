import React, { useState } from 'react';
import { X, Flame, TrendingUp, Clock, BookOpen, Award, CheckCircle2 } from 'lucide-react';
import { loadReadingAnalytics, getLast7DaysLogs } from '../utils/analytics';
import { loadKhatmahPlan } from '../utils/khatmah';
import { useTheme } from '../context/ThemeContext';

interface ReadingAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReadingAnalyticsModal: React.FC<ReadingAnalyticsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [analytics] = useState(() => loadReadingAnalytics());
  const [khatmah] = useState(() => loadKhatmahPlan());

  if (!isOpen) return null;

  const weeklyLogs = getLast7DaysLogs(analytics);
  const maxPages = Math.max(5, ...weeklyLogs.map(l => l.pages));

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
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                إحصائيات القراءة والاستمرارية
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                تابع سلسلة أيامك المباركة وإنجازك القرآني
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
          <div className="p-5 bg-gradient-to-r from-[#8C6819] to-[#AA8123] text-white rounded-2xl shadow-md flex items-center justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#F8E7BE] font-semibold mb-1">
                <Flame className="w-4 h-4 text-amber-300 fill-current" />
                <span>سلسلة الأيام المتتالية</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-bold font-mono text-white">
                  {analytics.currentStreak}
                </span>
                <span className="text-sm text-[#F6DF9C] font-semibold">يوماً مستمراً</span>
              </div>
              <p className="text-[11px] text-[#F3E0B5] mt-1">
                {analytics.currentStreak >= 7
                  ? 'ثبات مبارك! «أحب الأعمال إلى الله أدومها وإن قل»'
                  : 'استمر في وردك اليومي لرفع وتيرة الحفظ والبركة'}
              </p>
            </div>

            <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
              <Award className="w-10 h-10 text-amber-200" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className={`p-3 border rounded-2xl text-center ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E3D9C3]'}`}>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center mb-1 ${isDarkSurface ? 'bg-amber-400/20 text-amber-300' : 'bg-[#FAF5EA] text-[#8C6819]'}`}>
                <BookOpen className="w-4 h-4" />
              </div>
              <span className={`text-[11px] block ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>إجمالي الصفحات</span>
              <span className={`text-lg font-bold font-mono ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>{analytics.totalPagesRead}</span>
            </div>

            <div className={`p-3 border rounded-2xl text-center ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E3D9C3]'}`}>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center mb-1 ${isDarkSurface ? 'bg-amber-400/20 text-amber-300' : 'bg-[#FAF5EA] text-[#8C6819]'}`}>
                <Clock className="w-4 h-4" />
              </div>
              <span className={`text-[11px] block ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>وقت القراءة</span>
              <span className={`text-lg font-bold font-mono ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>{analytics.totalReadingMinutes} د</span>
            </div>

            <div className={`p-3 border rounded-2xl text-center ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E3D9C3]'}`}>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center mb-1 ${isDarkSurface ? 'bg-amber-400/20 text-amber-300' : 'bg-[#FAF5EA] text-[#8C6819]'}`}>
                <Award className="w-4 h-4" />
              </div>
              <span className={`text-[11px] block ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>أطول سلسلة</span>
              <span className={`text-lg font-bold font-mono ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>{analytics.longestStreak} يوم</span>
            </div>
          </div>

          <div className={`p-4 border rounded-2xl ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E3D9C3]'}`}>
            <div className="flex items-center justify-between mb-4">
              <h4 className={`font-bold text-xs ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                نشاط القراءة خلال آخر 7 أيام:
              </h4>
              <span className={`text-[10px] ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7A65]'}`}>
                الصفحات المقروءة يومياً
              </span>
            </div>

            <div className={`flex items-end justify-between gap-2 h-36 pt-4 pb-1 border-b ${isDarkSurface ? 'border-white/10' : 'border-[#F0E6D0]'}`}>
              {weeklyLogs.map((log) => {
                const heightPercent = maxPages > 0 ? Math.max(10, Math.round((log.pages / maxPages) * 100)) : 10;
                return (
                  <div key={log.date} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className={`text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                      {log.pages}
                    </span>
                    <div className={`w-full rounded-t-md overflow-hidden flex items-end h-24 ${isDarkSurface ? 'bg-white/10' : 'bg-[#F4EEDF]'}`}>
                      <div
                        className={`w-full transition-all rounded-t-md ${isDarkSurface ? 'bg-amber-400 group-hover:bg-amber-300' : 'bg-[#8C6819] group-hover:bg-[#725310]'}`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className={`text-[10px] mt-1 font-medium ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                      {log.dayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`p-3.5 border rounded-2xl flex items-center gap-3 ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-[#FAF5EA] border-[#E0D4BA]'}`}>
            <div className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${isDarkSurface ? 'bg-emerald-500/20 border-emerald-400/30 text-emerald-300' : 'bg-emerald-100 border-emerald-300 text-emerald-800'}`}>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className={`text-xs font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>ختمة مستمرة بإذن الله</p>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                لقد أنجزت حتى الآن {khatmah.completedKhatmahs} ختمات كاملة للقرآن الكريم. نسأل الله القبول والبركة.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`px-5 py-3 text-left border-t ${
            themeMode === 'glass'
              ? 'bg-white/[0.06] border-white/15'
              : isDarkSurface
                ? 'bg-white/[0.04] border-zinc-800'
                : 'bg-[#F4EEDF] border-[#E3D9C3]'
          }`}
        >
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
