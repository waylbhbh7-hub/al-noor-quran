import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  CheckCircle,
  HardDrive,
  Trash2,
  RefreshCw,
  Search,
  BookOpen,
  Volume2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
  WifiOff
} from 'lucide-react';
import { SURAHS } from '../data/surahs';
import { RECITERS } from '../data/reciters';
import { Surah, Reciter } from '../types';
import {
  isSurahAudioCached,
  downloadSurahAudio,
  downloadSurahToDevice,
  deleteSurahAudio,
  getOfflineStorageDetails,
  initOfflineQuran
} from '../utils/offlineQuranDB';
import { useOnlineStatus } from '../utils/useOnlineStatus';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { matchesSurahSearch } from '../utils/arabicSearch';

interface OfflineManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedReciterId: string;
  onSelectReciter: (id: string) => void;
  onJumpToSurah?: (surahNumber: number) => void;
  onOpenApkModal?: () => void;
}

export const OfflineManagerModal: React.FC<OfflineManagerModalProps> = ({
  isOpen,
  onClose,
  selectedReciterId,
  onSelectReciter,
  onJumpToSurah,
  onOpenApkModal,
}) => {
  const isOnline = useOnlineStatus();
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t, dir, isRTL } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadedSurahs, setDownloadedSurahs] = useState<number[]>([]);
  const [downloadingSurahs, setDownloadingSurahs] = useState<Record<number, number>>({});
  const [savingToPhoneSurahs, setSavingToPhoneSurahs] = useState<Record<number, number>>({});
  const [storageInfo, setStorageInfo] = useState({ usage: '0', quota: '0' });
  const [batchDownloading, setBatchDownloading] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, surahName: '', filePct: 0 });
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [quranTextStatus, setQuranTextStatus] = useState<'checking' | 'cached' | 'syncing'>('checking');

  const currentReciter = RECITERS.find(r => r.id === selectedReciterId) || RECITERS[0];

  // Refresh cached surahs list and storage details
  const refreshStorage = async () => {
    try {
      const details = await getOfflineStorageDetails(currentReciter.serverUrl);
      setDownloadedSurahs(details.downloadedSurahs);
      setStorageInfo({
        usage: details.storageUsageMb,
        quota: details.storageQuotaMb,
      });
      setQuranTextStatus('cached');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshStorage();
      initOfflineQuran().then(() => setQuranTextStatus('cached'));
    }
  }, [isOpen, selectedReciterId]);

  if (!isOpen) return null;

  const handleDownloadSingle = async (surah: Surah) => {
    setDownloadError(null);
    setDownloadingSurahs(prev => ({ ...prev, [surah.number]: 2 }));
    let lastError = '';
    const success = await downloadSurahAudio(
      currentReciter.serverUrl,
      surah.number,
      (pct) => {
        setDownloadingSurahs(prev => ({ ...prev, [surah.number]: pct }));
      },
      (msg) => {
        lastError = msg;
      }
    );

    setDownloadingSurahs(prev => {
      const copy = { ...prev };
      delete copy[surah.number];
      return copy;
    });

    if (success) {
      setDownloadedSurahs(prev => [...new Set([...prev, surah.number])]);
      refreshStorage();
    } else {
      setDownloadError(`${t.downloadErrorPrefix} ${surah.name}${lastError ? ` (${lastError})` : ''}`);
    }
  };

  const handleDeleteSingle = async (surahNumber: number) => {
    await deleteSurahAudio(currentReciter.serverUrl, surahNumber);
    setDownloadedSurahs(prev => prev.filter(n => n !== surahNumber));
    refreshStorage();
  };

  const handleSaveToPhoneSingle = async (surah: Surah) => {
    if (savingToPhoneSurahs[surah.number] !== undefined) return;
    setDownloadError(null);
    setSavingToPhoneSurahs(prev => ({ ...prev, [surah.number]: 2 }));
    let lastError = '';
    const success = await downloadSurahToDevice(
      currentReciter.serverUrl,
      surah.number,
      surah.name,
      currentReciter.name,
      (pct) => {
        setSavingToPhoneSurahs(prev => ({ ...prev, [surah.number]: pct }));
      },
      (msg) => {
        lastError = msg;
      }
    );

    setSavingToPhoneSurahs(prev => {
      const copy = { ...prev };
      delete copy[surah.number];
      return copy;
    });

    if (!success) {
      setDownloadError(`${t.downloadErrorPrefix} ${surah.name}${lastError ? ` (${lastError})` : ''}`);
    }
  };

  // Batch download helper
  const runBatchDownload = async (surahNumbers: number[]) => {
    if (batchDownloading || surahNumbers.length === 0) return;
    setDownloadError(null);
    setBatchDownloading(true);
    let failedCount = 0;
    let lastError = '';
    let count = 0;

    for (const num of surahNumbers) {
      const s = SURAHS.find(sur => sur.number === num);
      const surahLabel = s ? s.name : `${t.surahWord} ${num}`;
      setBatchProgress({
        current: count + 1,
        total: surahNumbers.length,
        surahName: surahLabel,
        filePct: 0,
      });

      const ok = await downloadSurahAudio(
        currentReciter.serverUrl,
        num,
        (pct) => {
          setBatchProgress(prev => ({ ...prev, filePct: pct }));
        },
        (msg) => {
          lastError = msg;
        }
      );

      if (ok) {
        setDownloadedSurahs(prev => [...new Set([...prev, num])]);
      } else {
        failedCount++;
      }
      count++;
    }

    setBatchDownloading(false);
    if (failedCount > 0) {
      setDownloadError(`${t.downloadErrorPrefix} (${failedCount}/${surahNumbers.length})${lastError ? ` — ${lastError}` : ''}`);
    }
    refreshStorage();
  };

  // Batch download top surahs (Al-Faatiha, Al-Kahf, Yasin, Ar-Rahman, Al-Waqi'ah, Al-Mulk)
  const handleDownloadTopSurahs = async () => {
    const topSurahNumbers = [1, 18, 36, 55, 56, 67];
    const toDownload = topSurahNumbers.filter(n => !downloadedSurahs.includes(n));
    await runBatchDownload(toDownload);
  };

  // Batch download Juz Amma (Surahs 78 to 114)
  const handleDownloadJuzAmma = async () => {
    const juzAmmaNumbers: number[] = [];
    for (let i = 78; i <= 114; i++) {
      if (!downloadedSurahs.includes(i)) juzAmmaNumbers.push(i);
    }
    await runBatchDownload(juzAmmaNumbers);
  };

  const filteredSurahs = SURAHS.filter(s => matchesSurahSearch(s, searchQuery));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      dir={dir}
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl rounded-3xl shadow-2xl border flex flex-col max-h-[92vh] overflow-hidden transition-all ${
          isGlassActive
            ? 'ios-glass-sheet'
            : isDarkSurface
              ? 'bg-[#1C1C22] border-zinc-700 text-slate-100'
              : 'bg-[#FAF7F2] border-[#D4AF37]/40 text-[#24201D]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between ${
            themeMode === 'glass'
              ? 'bg-white/[0.06] border-white/15'
              : isDarkSurface
                ? 'bg-white/[0.04] border-zinc-800'
                : isGlassActive
                  ? 'bg-white/45 border-[#E3D9C3]/80'
                  : 'bg-gradient-to-r from-[#FAF5E8] to-[#FAF7F2] border-[#E8DFC8]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isDarkSurface
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : 'bg-[#8C6819]/15 text-[#8C6819]'
              }`}
            >
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-lg font-bold font-serif flex items-center gap-2 ${isDarkSurface ? 'text-white' : 'text-[#24201D]'}`}>
                <span>{t.offlineModalTitle}</span>
                <span
                  className={`text-[11px] font-normal px-2 py-0.5 rounded-full border ${
                    isDarkSurface
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                      : 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25'
                  }`}
                >
                  100% Offline
                </span>
              </h2>
              <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6F60]'}`}>
                {t.offlineModalSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isDarkSurface
                ? 'text-slate-300 hover:text-white hover:bg-white/10'
                : 'text-[#7A6F60] hover:text-[#24201D] hover:bg-black/5'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Status Box: Quran Text 100% Offline */}
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              isDarkSurface
                ? 'bg-emerald-500/12 border-emerald-400/30'
                : 'bg-emerald-50 border-emerald-500/30'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                isDarkSurface
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-emerald-500/20 text-emerald-700'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex-1 text-xs">
              <div className={`font-bold text-sm flex items-center gap-2 ${isDarkSurface ? 'text-emerald-200' : 'text-emerald-900'}`}>
                <span>{t.quranTextReadyTitle}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    isDarkSurface ? 'bg-emerald-500/25 text-emerald-200' : 'bg-emerald-500/20 text-emerald-700'
                  }`}
                >
                  {quranTextStatus === 'cached' ? t.statusReady : t.statusSyncing}
                </span>
              </div>
              <p className={`mt-1 leading-relaxed ${isDarkSurface ? 'text-emerald-100/80' : 'text-emerald-800/85'}`}>
                {t.quranTextReadyDesc}
              </p>
            </div>
          </div>

          {downloadError && (
            <div className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
              isDarkSurface
                ? 'bg-rose-500/15 border-rose-400/35 text-rose-200'
                : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}>
              <span className="font-medium">{downloadError}</span>
              <button
                type="button"
                onClick={() => setDownloadError(null)}
                className="p-1 rounded-lg hover:bg-black/10 cursor-pointer shrink-0"
                aria-label={t.close}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Storage & Reciter Selector Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Reciter Selector */}
            <div className="p-3 rounded-2xl border themed-subcard">
              <label className={`text-xs font-bold mb-1.5 flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                <Volume2 className="w-3.5 h-3.5" />
                <span>{t.selectReciterDownload}</span>
              </label>
              <select
                value={selectedReciterId}
                onChange={(e) => onSelectReciter(e.target.value)}
                className="w-full text-xs border rounded-lg p-2 themed-input focus:outline-none focus:ring-1 focus:ring-[#8C6819]"
              >
                {RECITERS.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.style})
                  </option>
                ))}
              </select>
            </div>

            {/* Storage Usage Stats */}
            <div className="p-3 rounded-2xl border themed-subcard flex items-center justify-between">
              <div>
                <span className={`text-xs font-bold flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>{t.storageUsedLabel}</span>
                </span>
                <div className={`text-sm font-bold mt-1 ${isDarkSurface ? 'text-white' : 'text-[#24201D]'}`}>
                  {storageInfo.usage} MB{' '}
                  <span className={`text-[11px] font-normal ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6F60]'}`}>
                    {t.ofWord} {storageInfo.quota}
                  </span>
                </div>
                <div className={`text-[11px] mt-0.5 ${isDarkSurface ? 'text-emerald-300' : 'text-emerald-700'}`}>
                  {downloadedSurahs.length} {t.surahsSavedOffline}
                </div>
              </div>

              <button
                onClick={refreshStorage}
                title={t.refresh}
                className={`p-2 rounded-lg transition cursor-pointer ${
                  isDarkSurface
                    ? 'text-slate-300 hover:text-white hover:bg-white/10'
                    : 'text-[#7A6F60] hover:text-[#24201D] hover:bg-black/5'
                }`}
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Batch Download Shortcuts */}
          <div className="p-3.5 rounded-2xl border themed-subcard">
            <div className={`text-xs font-bold mb-2 flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.quickBatchTitle}</span>
            </div>

            {batchDownloading ? (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs">
                <div className={`flex items-center justify-between mb-1 ${isDarkSurface ? 'text-amber-200' : 'text-amber-900'}`}>
                  <span>{t.downloadingLabel} <strong>{batchProgress.surahName}</strong> ({batchProgress.filePct}%)</span>
                  <span>{batchProgress.current} / {batchProgress.total}</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkSurface ? 'bg-amber-950' : 'bg-amber-200'}`}>
                  <div
                    className="h-full bg-amber-500 transition-all duration-200"
                    style={{ width: `${Math.min(100, Math.round((((batchProgress.current - 1) + batchProgress.filePct / 100) / Math.max(1, batchProgress.total)) * 100))}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleDownloadTopSurahs}
                  disabled={!isOnline}
                  className={`px-3 py-1.5 rounded-lg text-white text-xs font-medium flex items-center gap-1.5 transition shadow-sm cursor-pointer disabled:opacity-50 ${
                    themeMode === 'glass'
                      ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                      : 'bg-[#8C6819] hover:bg-[#725414]'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadTopSurahs}</span>
                </button>

                <button
                  onClick={handleDownloadJuzAmma}
                  disabled={!isOnline}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${
                    isDarkSurface
                      ? 'bg-white/10 hover:bg-white/15 text-amber-200 border-white/20'
                      : 'bg-[#FAF7F2] hover:bg-[#EAE1CF] text-[#8C6819] border-[#D4AF37]/40'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadJuzAmma}</span>
                </button>
              </div>
            )}
            {!isOnline && (
              <div className={`text-[11px] mt-2 flex items-center gap-1 ${isDarkSurface ? 'text-amber-300' : 'text-amber-700'}`}>
                <WifiOff className="w-3 h-3" />
                <span>{t.offlineNoNetNote}</span>
              </div>
            )}
          </div>

          {/* Surah List Search */}
          <div className="relative">
            <Search className={`w-4 h-4 absolute ${isRTL ? 'right-3' : 'left-3'} top-3 ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6F60]'}`} />
            <input
              type="text"
              placeholder={t.searchOfflinePlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-xs ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border themed-input focus:outline-none focus:ring-2 focus:ring-[#8C6819]`}
            />
          </div>

          {/* Surah List */}
          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {filteredSurahs.map(surah => {
              const isDownloaded = downloadedSurahs.includes(surah.number);
              const progress = downloadingSurahs[surah.number];
              const isDownloading = progress !== undefined;

              return (
                <div
                  key={surah.number}
                  className="p-2.5 rounded-xl border themed-subcard flex items-center justify-between hover:border-[#D4AF37]/50 transition text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-[11px] ${
                        isDarkSurface
                          ? 'bg-amber-400/15 border-amber-300/30 text-amber-200'
                          : 'bg-[#FAF5E8] border-[#D4AF37]/30 text-[#8C6819]'
                      }`}
                    >
                      {surah.number}
                    </span>
                    <div>
                      <div className={`font-bold flex items-center gap-2 ${isDarkSurface ? 'text-white' : 'text-[#24201D]'}`}>
                        <span>سورة {surah.name}</span>
                        {isDownloaded && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-normal flex items-center gap-0.5 ${
                              isDarkSurface
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-emerald-500/10 text-emerald-700'
                            }`}
                          >
                            <CheckCircle className="w-2.5 h-2.5" /> {t.offlineBadge}
                          </span>
                        )}
                      </div>
                      <span className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6F60]'}`}>
                        {surah.englishName} • {surah.numberOfAyahs}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {onJumpToSurah && (
                      <button
                        onClick={() => {
                          onJumpToSurah(surah.number);
                          onClose();
                        }}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                          isDarkSurface
                            ? 'bg-white/10 hover:bg-white/18 text-amber-200'
                            : 'bg-[#FAF5E8] hover:bg-[#EAE1CF] text-[#8C6819]'
                        }`}
                      >
                        {t.readSurah}
                      </button>
                    )}

                    {/* Save MP3 directly to phone / device Downloads folder */}
                    <button
                      onClick={() => handleSaveToPhoneSingle(surah)}
                      disabled={savingToPhoneSurahs[surah.number] !== undefined || (!isOnline && !isDownloaded)}
                      title={`${t.saveToPhone} (MP3)`}
                      className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 border transition cursor-pointer disabled:opacity-40 ${
                        isDarkSurface
                          ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/30'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {savingToPhoneSurahs[surah.number] !== undefined ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span className="font-mono">{savingToPhoneSurahs[surah.number]}%</span>
                        </>
                      ) : (
                        <>
                          <Smartphone className="w-3 h-3" />
                          <span className="hidden sm:inline">{t.saveToPhone}</span>
                        </>
                      )}
                    </button>

                    {isDownloaded ? (
                      <button
                        onClick={() => handleDeleteSingle(surah.number)}
                        title={t.offlineBadge}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : isDownloading ? (
                      <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 text-[11px] flex items-center gap-1 font-mono">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>{progress}%</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleDownloadSingle(surah)}
                        disabled={!isOnline}
                        className={`px-2.5 py-1 rounded-lg text-white text-[11px] font-medium flex items-center gap-1 transition cursor-pointer disabled:opacity-40 ${
                          themeMode === 'glass'
                            ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/35'
                            : 'bg-[#8C6819] hover:bg-[#725414]'
                        }`}
                      >
                        <Download className="w-3 h-3" />
                        <span>{t.downloadOffline}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div
          className={`px-5 py-3 border-t flex items-center justify-between flex-wrap gap-2 text-xs ${
            themeMode === 'glass'
              ? 'bg-white/[0.05] border-white/15 text-slate-300'
              : isDarkSurface
                ? 'bg-zinc-900/70 border-zinc-800 text-slate-300'
                : 'bg-[#FAF5E8] border-[#E8DFC8] text-[#7A6F60]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Smartphone className={`w-4 h-4 ${isDarkSurface ? 'text-amber-200' : 'text-[#8C6819]'}`} />
            <span>{t.offlineFooterNote}</span>
            {onOpenApkModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenApkModal();
                }}
                className={`mx-2 font-bold hover:underline flex items-center gap-1 cursor-pointer ${
                  isDarkSurface ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadApkAndroid}</span>
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className={`px-4 py-1.5 rounded-xl font-medium transition cursor-pointer ${
              themeMode === 'glass'
                ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                : 'bg-[#8C6819] text-white hover:bg-[#725414]'
            }`}
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
