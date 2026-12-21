import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Bookmark as BookmarkIcon,
  BookOpen,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Search,
  List,
  Target,
  TrendingUp,
  Repeat,
  Share2,
  Sliders,
  Type,
  ImageIcon,
  Copy,
  Check,
  X,
  DownloadCloud,
  CheckCircle2,
  Clock,
  HelpCircle,
  HardDrive,
  Smartphone
} from 'lucide-react';
import {
  SURAHS,
  JUZ_LIST,
  getSurahByPage,
  getJuzByPage,
  getMushafPageImageUrls,
} from '../data/surahs';
import { RECITERS, getSurahAudioUrl } from '../data/reciters';
import { fetchPageAyahs, fetchPageTafseer, toArabicNumerals, Ayah, TafseerAyah } from '../data/quranAyahs';
import { Bookmark, BookmarkCategory, Surah, ThemeMode, QuranFont } from '../types';
import { KhatmahPlannerModal } from './KhatmahPlannerModal';
import { ReadingAnalyticsModal } from './ReadingAnalyticsModal';
import { HifzRepeatModal } from './HifzRepeatModal';
import { QuoteCardModal } from './QuoteCardModal';
import { ThemeAndFontSettingsModal } from './ThemeAndFontSettingsModal';
import { recordReadingProgress, loadReadingAnalytics } from '../utils/analytics';
import { updateKhatmahCurrentPage, loadKhatmahPlan } from '../utils/khatmah';
import { downloadSurahAudio, downloadSurahToDevice, getCachedAudioObjectUrl, isSurahAudioCached } from '../utils/offlineQuranDB';
import { matchesSurahSearch } from '../utils/arabicSearch';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const BOOKMARK_CATEGORIES: Record<BookmarkCategory, { id: BookmarkCategory; label: string; color: string; ribbonBg: string }> = {
  wird: {
    id: 'wird',
    label: 'الورد اليومي',
    color: '#059669', // Emerald
    ribbonBg: 'from-emerald-700 to-emerald-500',
  },
  tadabbur: {
    id: 'tadabbur',
    label: 'تدبر آية',
    color: '#7C3AED', // Purple
    ribbonBg: 'from-purple-700 to-purple-500',
  },
  hifz: {
    id: 'hifz',
    label: 'مراجعة وتثبيت',
    color: '#D97706', // Amber/Gold
    ribbonBg: 'from-amber-600 to-amber-400',
  },
  general: {
    id: 'general',
    label: 'فاصل عام',
    color: '#DC2626', // Crimson Red
    ribbonBg: 'from-rose-700 to-rose-500',
  },
};

interface QuranViewerProps {
  onOpenOfflineManager?: () => void;
}

export const QuranViewer: React.FC<QuranViewerProps> = ({
  onOpenOfflineManager,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const saved = localStorage.getItem('alnoor_last_page');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [activeTab, setActiveTab] = useState<'mushaf' | 'surahs' | 'bookmarks'>('mushaf');
  const [viewMode, setViewMode] = useState<'text' | 'image'>('text'); // Words with numbering vs Medina mushaf page
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReciterId, setSelectedReciterId] = useState('mishary');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [imageSourceIndex, setImageSourceIndex] = useState(0);
  const [showTafseerModal, setShowTafseerModal] = useState(false);
  const [tafseerItems, setTafseerItems] = useState<TafseerAyah[]>([]);
  const [loadingTafseer, setLoadingTafseer] = useState(false);
  const [tafseerError, setTafseerError] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const sessionReadPagesRef = useRef<Set<number>>(new Set());

  // Global Synchronized Themes and Typography settings
  const {
    themeMode,
    setThemeMode: handleThemeChange,
    glassMenus,
    quranFont,
    setQuranFont: handleFontChange,
    fontSize,
    setFontSize: handleFontSizeChange,
    isDarkSurface,
  } = useTheme();
  const { t, isRTL, language } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';

  const [copiedAyah, setCopiedAyah] = useState<Ayah | null>(null);

  // Modals state
  const [showKhatmahModal, setShowKhatmahModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showHifzModal, setShowHifzModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [selectedAyahForQuote, setSelectedAyahForQuote] = useState<Ayah | null>(null);

  // Smart Bookmarks dialog state
  const [showBookmarkPicker, setShowBookmarkPicker] = useState(false);
  const [bookmarkCategory, setBookmarkCategory] = useState<BookmarkCategory>('wird');
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [activeBookmarkFilter, setActiveBookmarkFilter] = useState<string>('all');

  // Offline Audio Caching State
  const [isAudioCached, setIsAudioCached] = useState(false);
  const [isCachingAudio, setIsCachingAudio] = useState(false);
  const [audioCacheProgress, setAudioCacheProgress] = useState(0);
  const [isSavingToPhone, setIsSavingToPhone] = useState(false);
  const [phoneSaveProgress, setPhoneSaveProgress] = useState(0);
  const [audioCacheError, setAudioCacheError] = useState<string | null>(null);
  const [cachedAudioBlobUrl, setCachedAudioBlobUrl] = useState<string | null>(null);

  // Ayahs of the current page
  const [pageAyahs, setPageAyahs] = useState<Ayah[]>([]);
  const [loadingAyahs, setLoadingAyahs] = useState(false);

  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    const saved = localStorage.getItem('alnoor_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  const [pageInput, setPageInput] = useState<string>(() => currentPage.toString());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contentAreaRef = useRef<HTMLDivElement | null>(null);

  // Listen for scroll-to-top request when tab icon is tapped again
  useEffect(() => {
    const handleScrollToTop = (e: Event) => {
      const custom = e as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab === 'quran') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (contentAreaRef.current) {
          contentAreaRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('alnoor:scroll-to-top', handleScrollToTop);
    return () => {
      window.removeEventListener('alnoor:scroll-to-top', handleScrollToTop);
    };
  }, []);

  // Sync page input when currentPage changes
  useEffect(() => {
    setPageInput(currentPage.toString());
  }, [currentPage]);

  const handleJumpToPage = (targetVal?: number) => {
    const val = targetVal !== undefined ? targetVal : parseInt(pageInput, 10);
    if (!isNaN(val) && val >= 1 && val <= 604) {
      setCurrentPage(val);
      setPageInput(val.toString());
    } else {
      setPageInput(currentPage.toString());
    }
  };

  // Fetch Ayahs & update last visited page when current page changes.
  // Only mark the page as genuinely read after dwelling 6 seconds on it so jumping doesn't inflate Khatmah/stats.
  useEffect(() => {
    localStorage.setItem('alnoor_last_page', currentPage.toString());
    setImageLoading(true);
    setImageError(false);
    setImageSourceIndex(0);

    updateKhatmahCurrentPage(currentPage, { markRead: false });

    const dwellTimer = window.setTimeout(() => {
      updateKhatmahCurrentPage(currentPage, { markRead: true });
      if (!sessionReadPagesRef.current.has(currentPage)) {
        sessionReadPagesRef.current.add(currentPage);
        recordReadingProgress(1, 1);
      }
    }, 6000);

    let isMounted = true;
    setLoadingAyahs(true);
    fetchPageAyahs(currentPage).then(ayahs => {
      if (isMounted) {
        setPageAyahs(ayahs);
        setLoadingAyahs(false);
      }
    });

    return () => {
      isMounted = false;
      window.clearTimeout(dwellTimer);
    };
  }, [currentPage]);

  // Fetch real per-verse Tafseer Al-Muyassar when the Tafseer modal is open
  const loadTafseerForPage = (pageNum: number) => {
    setLoadingTafseer(true);
    setTafseerError(null);
    fetchPageTafseer(pageNum)
      .then((items) => {
        setTafseerItems(items);
        setLoadingTafseer(false);
      })
      .catch(() => {
        setTafseerItems([]);
        setLoadingTafseer(false);
        setTafseerError(
          language === 'en'
            ? 'Could not load Tafseer for this page. Please check your internet connection.'
            : 'تعذّر تحميل تفسير هذه الصفحة. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.'
        );
      });
  };

  useEffect(() => {
    if (!showTafseerModal) return;
    let active = true;
    setLoadingTafseer(true);
    setTafseerError(null);
    fetchPageTafseer(currentPage)
      .then((items) => {
        if (!active) return;
        setTafseerItems(items);
        setLoadingTafseer(false);
      })
      .catch(() => {
        if (!active) return;
        setTafseerItems([]);
        setLoadingTafseer(false);
        setTafseerError(
          language === 'en'
            ? 'Could not load Tafseer for this page. Please check your internet connection.'
            : 'تعذّر تحميل تفسير هذه الصفحة. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.'
        );
      });
    return () => {
      active = false;
    };
  }, [showTafseerModal, currentPage, language]);

  const currentSurah = getSurahByPage(currentPage);
  const currentJuz = getJuzByPage(currentPage);
  const currentBookmark = bookmarks.find(b => b.page === currentPage);
  const isBookmarked = !!currentBookmark;

  const currentReciter = RECITERS.find(r => r.id === selectedReciterId) || RECITERS[0];
  const audioSourceUrl = getSurahAudioUrl(currentReciter.serverUrl, currentSurah.number);

  // Check if current Surah audio is cached offline and prepare Blob URL for reliable offline playback
  useEffect(() => {
    let active = true;
    let objectUrlToRevoke: string | null = null;

    const syncCacheStatus = async () => {
      const cached = await isSurahAudioCached(currentReciter.serverUrl, currentSurah.number);
      if (!active) return;
      setIsAudioCached(cached);

      if (cached) {
        const objUrl = await getCachedAudioObjectUrl(currentReciter.serverUrl, currentSurah.number);
        if (!active) {
          if (objUrl) URL.revokeObjectURL(objUrl);
          return;
        }
        objectUrlToRevoke = objUrl;
        setCachedAudioBlobUrl(objUrl);
      } else {
        setCachedAudioBlobUrl(null);
      }
    };

    syncCacheStatus();

    const handleDownloaded = () => {
      syncCacheStatus();
    };
    const handleDeleted = () => {
      syncCacheStatus();
    };
    window.addEventListener('alnoor:audio-downloaded', handleDownloaded);
    window.addEventListener('alnoor:audio-deleted', handleDeleted);

    return () => {
      active = false;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
      window.removeEventListener('alnoor:audio-downloaded', handleDownloaded);
      window.removeEventListener('alnoor:audio-deleted', handleDeleted);
    };
  }, [currentReciter.serverUrl, currentSurah.number]);

  // Download / Cache audio offline using streaming helper + proxy fallback
  const handleCacheSurahAudio = async () => {
    if (isCachingAudio || isAudioCached) return;
    setAudioCacheError(null);
    setAudioCacheProgress(2);
    setIsCachingAudio(true);

    const ok = await downloadSurahAudio(
      currentReciter.serverUrl,
      currentSurah.number,
      (pct) => setAudioCacheProgress(pct),
      (msg) => setAudioCacheError(msg || t.audioDownloadFailed)
    );

    setIsCachingAudio(false);
    if (ok) {
      setIsAudioCached(true);
      setAudioCacheProgress(100);
    } else {
      setAudioCacheProgress(0);
    }
  };

  // Save current Surah MP3 file directly to the phone / device Downloads folder
  const handleSaveSurahToPhone = async () => {
    if (isSavingToPhone) return;
    setAudioCacheError(null);
    setPhoneSaveProgress(2);
    setIsSavingToPhone(true);

    const ok = await downloadSurahToDevice(
      currentReciter.serverUrl,
      currentSurah.number,
      currentSurah.name,
      currentReciter.name,
      (pct) => setPhoneSaveProgress(pct),
      (msg) => setAudioCacheError(msg || t.audioDownloadFailed)
    );

    setIsSavingToPhone(false);
    setPhoneSaveProgress(ok ? 100 : 0);
  };

  // Web MediaSession API for phone background & lock screen playback
  useEffect(() => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `سورة ${currentSurah.name}`,
        artist: currentReciter.name,
        album: 'القرآن الكريم - منصة النور والفرقان',
        artwork: [
          { src: '/icon.svg', sizes: '512x512', type: 'image/svg+xml' },
        ],
      });

      navigator.mediaSession.setActionHandler('play', () => {
        audioRef.current?.play();
        setIsPlayingAudio(true);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
        setIsPlayingAudio(false);
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        if (currentPage > 1) setCurrentPage(p => p - 1);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (currentPage < 604) setCurrentPage(p => p + 1);
      });
    }
  }, [currentSurah, currentReciter, currentPage]);

  // Arrow key navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        if (currentPage < 604) setCurrentPage(p => p + 1);
      } else if (e.key === 'ArrowRight') {
        if (currentPage > 1) setCurrentPage(p => p - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  // Bookmark actions
  const handleSaveBookmarkWithCategory = () => {
    const newBookmark: Bookmark = {
      id: `bm_${Date.now()}`,
      page: currentPage,
      surahName: currentSurah.name,
      category: bookmarkCategory,
      note: bookmarkNote.trim() || undefined,
      timestamp: Date.now(),
    };
    const updated = [newBookmark, ...bookmarks.filter(b => b.page !== currentPage)];
    setBookmarks(updated);
    localStorage.setItem('alnoor_bookmarks', JSON.stringify(updated));
    setShowBookmarkPicker(false);
    setBookmarkNote('');
  };

  const removeBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = bookmarks.filter(b => b.id !== id);
    setBookmarks(updated);
    localStorage.setItem('alnoor_bookmarks', JSON.stringify(updated));
  };

  const handleNextPage = () => {
    if (currentPage < 604) setCurrentPage(p => p + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(p => p - 1);
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlayingAudio(true);
      }).catch(err => {
        console.warn('Audio play error:', err);
      });
    }
  };

  const copyAyahText = (ayah: Ayah) => {
    const textToCopy = `${ayah.text} ﴿${toArabicNumerals(ayah.numberInSurah)}﴾ [سورة ${ayah.surahName}]`;
    try {
      navigator.clipboard.writeText(textToCopy);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
    setCopiedAyah(ayah);
    setTimeout(() => setCopiedAyah(null), 4000);
  };

  const openQuoteModalForAyah = (ayah?: Ayah | null, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const target = ayah || (pageAyahs.length > 0 ? pageAyahs[0] : null);
    setSelectedAyahForQuote(target);
    setShowQuoteModal(true);
  };

  const mushafImageUrls = getMushafPageImageUrls(currentPage);
  const activeMushafImageUrl = mushafImageUrls[imageSourceIndex] || mushafImageUrls[0];

  const filteredSurahs = SURAHS.filter(s => matchesSurahSearch(s, searchQuery));

  // Group ayahs by surah if page contains multiple surahs
  const surahsOnPage: { surahName: string; surahNumber: number; ayahs: Ayah[] }[] = [];
  pageAyahs.forEach(a => {
    let group = surahsOnPage.find(g => g.surahNumber === a.surahNumber);
    if (!group) {
      group = { surahName: a.surahName, surahNumber: a.surahNumber, ayahs: [] };
      surahsOnPage.push(group);
    }
    group.ayahs.push(a);
  });

  // Filtered bookmarks
  const filteredBookmarks = bookmarks.filter(b => {
    if (activeBookmarkFilter === 'all') return true;
    return b.category === activeBookmarkFilter;
  });

  // Dynamic Theme Styling Classes
  const getContainerBg = () => {
    if (themeMode === 'glass') return 'bg-transparent text-slate-100';
    if (themeMode === 'dark') return 'bg-[#121215] text-[#E4E4E7]';
    if (themeMode === 'white') return 'bg-[#F8FAFC] text-[#1E293B]';
    return 'bg-[#FAF7F2] text-[#24201D]';
  };

  const getMushafBoxBg = () => {
    if (themeMode === 'glass') return 'glass-card-surface text-[#FFFDF7] border-white/25 shadow-2xl';
    if (themeMode === 'dark') return 'bg-[#1C1C1F] border-[#3F3F46] text-[#F4F4F5] shadow-xl';
    if (themeMode === 'white') return 'bg-[#FFFFFF] border-slate-200 text-[#0F172A] shadow-md';
    return 'bg-[#FAF8F3] border-[#D8C9AA] text-[#24201D] shadow-md';
  };

  const getToolbarBtnClass = () => {
    if (isGlassActive) {
      return isDarkSurface
        ? 'ios-glass-tile text-slate-100 hover:text-amber-200'
        : 'ios-glass-tile text-[#5A4F40] hover:text-[#8C6819]';
    }
    return isDarkSurface
      ? 'bg-[#27272E] hover:bg-[#32323A] border border-[#3F3F46] text-zinc-200'
      : 'bg-[#FAF7F2] hover:bg-white border border-[#DDD1B8] text-[#5A4F40] hover:text-[#8C6819]';
  };

  const getFontClass = () => {
    if (quranFont === 'noto-naskh') return 'font-naskh';
    if (quranFont === 'tajawal') return 'font-sans font-medium';
    return 'font-quran';
  };

  const khatmahPlan = loadKhatmahPlan();
  const analyticsData = loadReadingAnalytics();

  return (
    <div className={`flex flex-col h-full ${getContainerBg()} transition-colors duration-200`}>
      {/* Audio Element (prefers cached offline Blob URL when available) */}
      <audio
        ref={audioRef}
        src={cachedAudioBlobUrl || audioSourceUrl}
        onEnded={() => setIsPlayingAudio(false)}
        onPause={() => setIsPlayingAudio(false)}
        onPlay={() => setIsPlayingAudio(true)}
      />

      {/* Top Quran Navigation Ribbon */}
      <div className={`px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm select-none border-b ${
        isGlassActive
          ? 'ios-glass-bar'
          : themeMode === 'dark'
            ? 'bg-[#1E1E22] border-[#2E2E33]'
            : themeMode === 'white'
              ? 'bg-white border-slate-200'
              : 'bg-[#F4EEDF] border-[#E3D9C3]'
      }`}>
        {/* Navigation Tabs */}
        <div className={`flex items-center gap-1 p-1 rounded-xl ${
          isGlassActive
            ? isDarkSurface ? 'bg-white/10 border border-white/15' : 'bg-white/50 border border-white/70'
            : isDarkSurface ? 'bg-black/30' : 'bg-[#EBE2CF]/60'
        }`}>
          <button
            onClick={() => setActiveTab('mushaf')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeTab === 'mushaf'
                ? isDarkSurface ? 'bg-white/20 text-amber-200 font-bold shadow-xs' : 'bg-white text-[#24201D] shadow-2xs font-bold'
                : isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-[#6E6354] hover:text-[#24201D]'
            }`}
          >
            {t.quranShort}
          </button>
          <button
            onClick={() => setActiveTab('surahs')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1 ${
              activeTab === 'surahs'
                ? isDarkSurface ? 'bg-white/20 text-amber-200 font-bold shadow-xs' : 'bg-white text-[#24201D] shadow-2xs font-bold'
                : isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-[#6E6354] hover:text-[#24201D]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>{t.surahIndex}</span>
          </button>
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1 ${
              activeTab === 'bookmarks'
                ? isDarkSurface ? 'bg-white/20 text-amber-200 font-bold shadow-xs' : 'bg-white text-[#24201D] shadow-2xs font-bold'
                : isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-[#6E6354] hover:text-[#24201D]'
            }`}
          >
            <BookmarkIcon className="w-3.5 h-3.5" />
            <span>{t.bookmarks} ({bookmarks.length})</span>
          </button>
        </div>

        {/* Feature Triggers: Khatmah & Analytics */}
        <div className="flex items-center gap-1.5">
          {/* Custom Khatmah Planner Button */}
          <button
            onClick={() => setShowKhatmahModal(true)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer text-xs ${getToolbarBtnClass()}`}
            title={t.khatmahLabel}
          >
            <Target className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <span className="font-semibold hidden sm:inline">{t.khatmahLabel}</span>
            <span className={`font-mono font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
              {Math.round((khatmahPlan.currentPage / 604) * 100)}%
            </span>
          </button>

          {/* Reading Analytics & Streak Button */}
          <button
            onClick={() => setShowAnalyticsModal(true)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer text-xs ${getToolbarBtnClass()}`}
            title={t.streakLabel}
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-semibold hidden sm:inline">{t.streakLabel}</span>
            <span className={`font-mono font-bold ${isDarkSurface ? 'text-amber-300' : 'text-amber-700'}`}>
              {analyticsData.currentStreak}d
            </span>
          </button>

          {/* Theme & Fonts Button */}
          <button
            onClick={() => setShowThemeModal(true)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer text-xs ${getToolbarBtnClass()}`}
            title={t.fontAndTheme}
          >
            <Sliders className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
            <span className="hidden md:inline">{t.fontAndTheme}</span>
          </button>
        </div>

        {/* View Mode Toggle & Smart Bookmark */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {activeTab === 'mushaf' && (
            <>
              {/* View Mode: Text vs Medina mushaf page image */}
              <div className={`flex items-center p-0.5 rounded-xl text-xs ${
                isGlassActive
                  ? isDarkSurface ? 'bg-white/10 border border-white/15' : 'bg-white/50 border border-white/70'
                  : isDarkSurface ? 'bg-black/30' : 'bg-[#EBE2CF]/70'
              }`}>
                <button
                  onClick={() => setViewMode('text')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'text'
                      ? isDarkSurface ? 'bg-white/20 text-amber-200 font-bold shadow-xs' : 'bg-white text-[#8C6819] font-bold shadow-2xs'
                      : isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-[#6E6354] hover:text-[#24201D]'
                  }`}
                  title={t.textView}
                >
                  <Type className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.textView}</span>
                </button>
                <button
                  onClick={() => setViewMode('image')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'image'
                      ? isDarkSurface ? 'bg-white/20 text-amber-200 font-bold shadow-xs' : 'bg-white text-[#8C6819] font-bold shadow-2xs'
                      : isDarkSurface ? 'text-slate-300 hover:text-white' : 'text-[#6E6354] hover:text-[#24201D]'
                  }`}
                  title={t.imageView}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.imageView}</span>
                </button>
              </div>

              {/* Tafseer Button */}
              <button
                onClick={() => setShowTafseerModal(true)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer text-xs ${getToolbarBtnClass()}`}
                title={t.tafseer}
              >
                <BookOpen className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <span className="hidden lg:inline">{t.tafseer}</span>
              </button>

              {/* Quote Card Share Button */}
              <button
                onClick={() => openQuoteModalForAyah(null)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer text-xs ${getToolbarBtnClass()}`}
                title={t.quoteCard}
              >
                <Share2 className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <span className="hidden lg:inline">{t.quoteCard}</span>
              </button>

              {/* Smart Bookmark Trigger */}
              <button
                onClick={() => {
                  if (isBookmarked) {
                    const updated = bookmarks.filter(b => b.page !== currentPage);
                    setBookmarks(updated);
                    localStorage.setItem('alnoor_bookmarks', JSON.stringify(updated));
                  } else {
                    setShowBookmarkPicker(true);
                  }
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer text-xs ${
                  isBookmarked
                    ? 'bg-[#8C6819] text-white border-[#8C6819]'
                    : getToolbarBtnClass()
                }`}
                title={isBookmarked ? t.bookmarkSaved : t.saveBookmark}
              >
                <BookmarkIcon className="w-3.5 h-3.5 fill-current" />
                <span className="hidden lg:inline">
                  {isBookmarked ? t.bookmarkSaved : t.saveBookmark}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div ref={contentAreaRef} className="flex-1 overflow-y-auto">
        {activeTab === 'mushaf' && (
          <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 flex flex-col items-center">
            {/* Mobile Header indicator */}
            <div className={`flex sm:hidden items-center justify-between w-full px-2 mb-2 text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6E5E]'}`}>
              <span className={`font-bold text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>سورة {currentSurah.name}</span>
              <span>الجزء {currentJuz} · صفحة {currentPage}</span>
            </div>

            {/* Medina Mushaf Manuscript Box */}
            <div className={`relative w-full max-w-[700px] ${getMushafBoxBg()} rounded-2xl border-2 overflow-hidden p-3 sm:p-6 select-text transition-colors`}>
              {/* Corner Traditional Flourishes */}
              <div className="absolute top-1.5 right-1.5 w-7 h-7 border-t-2 border-r-2 border-[#C59B27] rounded-tr-md pointer-events-none opacity-60" />
              <div className="absolute top-1.5 left-1.5 w-7 h-7 border-t-2 border-l-2 border-[#C59B27] rounded-tl-md pointer-events-none opacity-60" />
              <div className="absolute bottom-1.5 right-1.5 w-7 h-7 border-b-2 border-r-2 border-[#C59B27] rounded-br-md pointer-events-none opacity-60" />
              <div className="absolute bottom-1.5 left-1.5 w-7 h-7 border-b-2 border-l-2 border-[#C59B27] rounded-bl-md pointer-events-none opacity-60" />

              {/* Multi-Colored Smart Bookmark Hanging Ribbon */}
              {currentBookmark && (
                <div
                  className={`absolute top-0 right-8 z-10 w-7 h-14 bg-gradient-to-b ${
                    BOOKMARK_CATEGORIES[currentBookmark.category]?.ribbonBg || 'from-amber-600 to-amber-400'
                  } shadow-md flex flex-col items-center justify-between pt-1 pb-1 cursor-pointer transition-transform hover:scale-105`}
                  title={`فاصل: ${BOOKMARK_CATEGORIES[currentBookmark.category]?.label} - ${currentBookmark.note || ''}`}
                  onClick={() => setShowBookmarkPicker(true)}
                >
                  <BookmarkIcon className="w-3.5 h-3.5 text-white fill-current" />
                  <div className="w-2.5 h-2.5 border-t border-r border-[#FAF7F2] rotate-45" />
                </div>
              )}

              {/* Top Page Header Banner */}
              <div className={`pb-3 mb-4 border-b flex items-center justify-between text-xs select-none font-sans ${
                isDarkSurface ? 'border-white/15 text-slate-300' : 'border-[#E8DEC7]/60 text-[#7A6C58]'
              }`}>
                <span className={`font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>الجزء {currentJuz}</span>

                {/* Font Size Adjusters in Text View */}
                {viewMode === 'text' && (
                  <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border ${
                    isDarkSurface
                      ? 'bg-white/10 border-white/20 text-slate-200'
                      : 'bg-[#F2EBDC]/80 border-[#E0D4BA]'
                  }`}>
                    <span className={`text-[10px] ml-1 ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7A65]'}`}>حجم الخط:</span>
                    <button
                      onClick={() => handleFontSizeChange(Math.min(38, fontSize + 2))}
                      className={`w-5 h-5 flex items-center justify-center font-bold text-xs cursor-pointer ${isDarkSurface ? 'hover:text-amber-300' : 'hover:text-[#8C6819]'}`}
                      title="تكبير الخط"
                    >
                      +
                    </button>
                    <span className="text-[10px] font-mono px-1 font-bold">{fontSize}</span>
                    <button
                      onClick={() => handleFontSizeChange(Math.max(18, fontSize - 2))}
                      className={`w-5 h-5 flex items-center justify-center font-bold text-xs cursor-pointer ${isDarkSurface ? 'hover:text-amber-300' : 'hover:text-[#8C6819]'}`}
                      title="تصغير الخط"
                    >
                      -
                    </button>
                  </div>
                )}

                <span className={`font-bold font-amiri text-sm ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>سورة {currentSurah.name}</span>
              </div>

              {/* VIEW MODE 1: Quran Words & Numbering exactly like printed Mushafs */}
              {viewMode === 'text' && (
                <div className="min-h-[460px] py-2 px-1 sm:px-3 text-right">
                  {loadingAyahs ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                      <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin mb-3" />
                      <p className={`text-xs font-medium ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6E5E]'}`}>جاري إحضار كلمات السورة وترقيم الآيات...</p>
                    </div>
                  ) : pageAyahs.length > 0 ? (
                    <div className="space-y-6">
                      {surahsOnPage.map((surahGroup) => {
                        const targetSurah = SURAHS.find(s => s.number === surahGroup.surahNumber) || currentSurah;
                        const isStartOfSurah = surahGroup.ayahs.some(a => a.numberInSurah === 1);

                        return (
                          <div key={surahGroup.surahNumber} className="space-y-4">
                            {/* Surah Header Cartouche Ornament */}
                            {isStartOfSurah && (
                              <div className="relative my-4 select-none">
                                <div className={`border-2 rounded-xl p-2.5 text-center shadow-xs ${
                                  themeMode === 'glass'
                                    ? 'border-amber-300/45 bg-white/10 backdrop-blur-md'
                                    : themeMode === 'dark'
                                      ? 'border-amber-500/40 bg-[#27272E]'
                                      : 'border-[#C59B27] bg-gradient-to-r from-[#FBF5E8] via-[#F2E7CD] to-[#FBF5E8]'
                                }`}>
                                  <div className={`flex items-center justify-center gap-4 text-xs font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                                    <span className="font-amiri text-base">سُورَةُ {targetSurah.name}</span>
                                    <span>·</span>
                                    <span className={`text-[11px] font-sans font-normal ${isDarkSurface ? 'text-slate-300' : 'text-[#6E604E]'}`}>
                                      {targetSurah.revelationType} · آياتها {targetSurah.numberOfAyahs}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Basmalah for start of surah (except At-Tawba) */}
                            {isStartOfSurah && targetSurah.number !== 9 && (
                              <div className="text-center py-2 select-none">
                                <span className={`${getFontClass()} text-xl sm:text-2xl leading-relaxed tracking-wide opacity-95`}>
                                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                </span>
                              </div>
                            )}

                            {/* Flowing Verses with Ornamental Ayah Numbers */}
                            <div
                              className={`${getFontClass()} leading-[2.6] sm:leading-[2.8] text-justify ${isDarkSurface ? 'selection:bg-amber-500/30' : 'selection:bg-[#EBDDC3]'}`}
                              style={{ fontSize: `${fontSize}px` }}
                            >
                              {surahGroup.ayahs.map(ayah => (
                                <span
                                  key={ayah.number}
                                  className={`inline rounded px-0.5 transition-colors cursor-pointer group relative ${
                                    isDarkSurface ? 'hover:bg-white/10' : 'hover:bg-[#F2EAD8]/40'
                                  }`}
                                  onClick={() => copyAyahText(ayah)}
                                  title="اضغط لنسخ الآية - أو صمم بطاقة"
                                >
                                  {/* Ayah Text */}
                                  <span>{ayah.text} </span>

                                  {/* Verified Quran Ayah Number Cartouche: ﴿١﴾ */}
                                  <span className={`inline-flex items-center justify-center mx-1 select-none font-quran font-bold hover:scale-110 transition-transform ${
                                    isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                                  }`}>
                                    <span className={`text-sm sm:text-base font-normal ${isDarkSurface ? 'text-amber-400' : 'text-[#C59B27]'}`}>﴿</span>
                                    <span className={`text-xs sm:text-sm px-0.5 font-bold ${isDarkSurface ? 'text-amber-200' : 'text-[#6D5316]'}`}>
                                      {toArabicNumerals(ayah.numberInSurah)}
                                    </span>
                                    <span className={`text-sm sm:text-base font-normal ${isDarkSurface ? 'text-amber-400' : 'text-[#C59B27]'}`}>﴾</span>
                                  </span>

                                  {/* Quick Quote Card Share Action Button (always visible on mobile, prominent on hover) */}
                                  <button
                                    type="button"
                                    onClick={(e) => openQuoteModalForAyah(ayah, e)}
                                    className={`opacity-65 sm:opacity-45 group-hover:opacity-100 inline-flex items-center mx-0.5 p-1 rounded-md transition-all cursor-pointer align-middle ${
                                      isDarkSurface ? 'text-amber-300 hover:bg-white/15' : 'text-[#8C6819] hover:bg-[#EAE0CA]'
                                    }`}
                                    title="تصميم بطاقة ومشاركة الآية"
                                    aria-label={`مشاركة الآية ${ayah.numberInSurah} كبطاقة`}
                                  >
                                    <Share2 className="w-3.5 h-3.5" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Fallback Text */
                    <div className="text-center py-16">
                      <h4 className={`font-bold font-amiri text-xl mb-2 ${isDarkSurface ? 'text-amber-200' : 'text-[#3D3325]'}`}>سورة {currentSurah.name}</h4>
                      <p className={`text-xs mb-4 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6E5E]'}`}>صفحة {currentPage} · الجزء {currentJuz}</p>
                      <div className={`p-4 rounded-xl border font-quran text-lg leading-loose ${
                        isDarkSurface ? 'bg-white/10 border-white/20' : 'bg-[#F2EBDC] border-[#DDD0B7]'
                      }`}>
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        <br />
                        ﴿ قراءة مباركة لسورة {currentSurah.name} ﴾
                      </div>
                    </div>
                  )}

                  {copiedAyah && (
                    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#2E2820] text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-3 border border-[#8C6819]">
                      <span className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>تم نسخ الآية {copiedAyah.numberInSurah}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const target = copiedAyah;
                          setCopiedAyah(null);
                          openQuoteModalForAyah(target);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#8C6819] hover:bg-[#A67C21] text-white font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>تصميم بطاقة</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* VIEW MODE 2: Medina Mushaf Scanned Page */}
              {viewMode === 'image' && (
                <div className="relative min-h-[500px]">
                  {imageLoading && !imageError && (
                    <div className={`absolute inset-0 flex flex-col items-center justify-center z-10 rounded-xl backdrop-blur-sm ${
                      isDarkSurface ? 'bg-slate-950/60 text-slate-200' : 'bg-[#FAF7F2]/85 text-[#7A6E5E]'
                    }`}>
                      <div className="w-10 h-10 border-3 border-[#D4AF37] border-t-transparent rounded-full animate-spin mb-2" />
                      <p className="text-xs font-medium">جاري إحضار صورة الصفحة {currentPage}...</p>
                    </div>
                  )}

                  {!imageError ? (
                    <div className="flex justify-center items-center min-h-[500px] sm:min-h-[750px] bg-[#FFFDF7] rounded-xl p-1 sm:p-2 shadow-inner">
                      <img
                        key={`${currentPage}-${imageSourceIndex}`}
                        src={activeMushafImageUrl}
                        alt={`صفحة ${currentPage} من مصحف المدينة المنورة - سورة ${currentSurah.name}`}
                        className="w-full h-auto object-contain max-h-[82vh] transition-opacity duration-300 rounded-lg"
                        onLoad={() => setImageLoading(false)}
                        onError={() => {
                          if (imageSourceIndex < mushafImageUrls.length - 1) {
                            setImageLoading(true);
                            setImageSourceIndex((prev) => prev + 1);
                          } else {
                            setImageError(true);
                            setImageLoading(false);
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div className={`min-h-[400px] flex flex-col items-center justify-center text-center p-6 border rounded-xl gap-3 ${
                      isDarkSurface
                        ? 'bg-white/8 border-white/15 text-slate-200'
                        : 'bg-[#FAF6EE] border-[#E0D4B8] text-[#7A6E5E]'
                    }`}>
                      <BookOpen className={`w-10 h-10 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                      <p className="text-xs">تعذّر تحميل صورة الصفحة حالياً — تأكد من الاتصال بالإنترنت أو حاول مجدداً</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setImageError(false);
                            setImageLoading(true);
                            setImageSourceIndex(0);
                          }}
                          className="px-4 py-1.5 rounded-lg bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-bold cursor-pointer"
                        >
                          إعادة المحاولة
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('text')}
                          className="px-4 py-1.5 rounded-lg border border-[#D5C7AA] text-xs font-semibold ios-glass-tile cursor-pointer"
                        >
                          عرض نص الآيات
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Page Number Ornament */}
              <div className={`mt-4 pt-2.5 border-t flex items-center justify-between text-xs px-2 font-mono select-none ${
                isDarkSurface ? 'border-white/15 text-slate-300' : 'border-[#E8DFC8]/60 text-[#8C7E6A]'
              }`}>
                <span>الجزء {currentJuz}</span>
                <span className={`font-bold px-3 py-0.5 rounded-full border ${
                  isDarkSurface
                    ? 'text-amber-300 bg-white/10 border-white/25'
                    : 'text-[#8C6819] bg-[#EFE7D5]/80 border-[#DFCFA8]'
                }`}>
                  {currentPage}
                </span>
                <span>سورة {currentSurah.name}</span>
              </div>
            </div>

            {/* Page Navigation & Selection Toolbar */}
            <div className={`w-full max-w-[700px] mt-4 p-3 rounded-2xl border shadow-xs flex flex-col gap-2.5 ${
              themeMode === 'glass'
                ? 'themed-card'
                : themeMode === 'dark'
                  ? 'bg-[#1C1C1F] border-[#3F3F46]'
                  : themeMode === 'white'
                    ? 'bg-white border-slate-200'
                    : 'bg-[#F4EEDF] border-[#DCD0B5]'
            }`}>
              <div className="flex items-center justify-between gap-2">
                {/* Previous Page Button */}
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage <= 1}
                  className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs whitespace-nowrap ${getToolbarBtnClass()}`}
                  title="الصفحة السابقة"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>{t.prevPage}</span>
                </button>

                {/* Surah Selector */}
                <div className="flex items-center gap-1.5 flex-1 max-w-[260px] sm:max-w-xs justify-center">
                  <span className={`text-[11px] hidden md:inline shrink-0 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6E5E]'}`}>{t.surahWord}:</span>
                  <select
                    value={currentSurah.number}
                    onChange={(e) => {
                      const num = parseInt(e.target.value, 10);
                      const target = SURAHS.find(s => s.number === num);
                      if (target) {
                        handleJumpToPage(target.startPage);
                      }
                    }}
                    className="w-full text-xs themed-input border rounded-lg px-2 py-1.5 font-medium focus:outline-hidden focus:ring-1 focus:ring-[#8C6819] cursor-pointer truncate"
                    title={t.surahIndex}
                  >
                    {SURAHS.map(s => (
                      <option key={s.number} value={s.number}>
                        {s.number}. {language === 'en' || language === 'fr' ? s.englishName : `${t.surahWord} ${s.name}`} ({s.startPage})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Next Page Button */}
                <button
                  onClick={handleNextPage}
                  disabled={currentPage >= 604}
                  className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs whitespace-nowrap ${getToolbarBtnClass()}`}
                  title={t.nextPage}
                >
                  <span>{t.nextPage}</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Exact Page Jump & Quick Step Bar */}
              <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                isDarkSurface ? 'border-white/15 text-slate-300' : 'border-[#E8DFC8]/60 text-[#7A6E5E]'
              }`}>
                {/* Direct Page Input Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleJumpToPage();
                  }}
                  className="flex items-center gap-1.5"
                >
                  <label htmlFor="jump-page-input" className={`text-[11px] font-semibold ${isDarkSurface ? 'text-slate-200' : 'text-[#665744]'}`}>
                    {t.jumpToPage}
                  </label>
                  <input
                    id="jump-page-input"
                    type="number"
                    min="1"
                    max="604"
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    className="w-16 px-2 py-1 themed-input border rounded text-center text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-[#8C6819]"
                    placeholder="1-604"
                  />
                  <span className="text-[11px] opacity-80">/ 604</span>
                  <button
                    type="submit"
                    className="px-2.5 py-1 bg-[#8C6819] hover:bg-[#725310] text-white text-[11px] font-semibold rounded transition-colors cursor-pointer shadow-2xs"
                  >
                    {t.go}
                  </button>
                </form>

                {/* Quick Shortcuts (+10 / -10 pages and current surah start) */}
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="opacity-80 hidden sm:inline">{t.quickJump}</span>
                  <button
                    onClick={() => handleJumpToPage(Math.max(1, currentPage - 10))}
                    disabled={currentPage <= 1}
                    className={`px-1.5 py-0.5 rounded text-[10px] disabled:opacity-30 cursor-pointer font-mono ${getToolbarBtnClass()}`}
                  >
                    -10
                  </button>
                  <button
                    onClick={() => handleJumpToPage(currentSurah.startPage)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer ${getToolbarBtnClass()}`}
                  >
                    {t.startOfSurah}
                  </button>
                  <button
                    onClick={() => handleJumpToPage(Math.min(604, currentPage + 10))}
                    disabled={currentPage >= 604}
                    className={`px-1.5 py-0.5 rounded text-[10px] disabled:opacity-30 cursor-pointer font-mono ${getToolbarBtnClass()}`}
                  >
                    +10
                  </button>
                </div>
              </div>
            </div>

            {/* Audio Recitation Player Ribbon with Hifz Repeat & Offline Caching */}
            <div className={`w-full max-w-[700px] mt-4 p-3 rounded-2xl border shadow-xs ${
              themeMode === 'glass'
                ? 'themed-card'
                : themeMode === 'dark'
                  ? 'bg-[#1C1C1F] border-[#3F3F46]'
                  : themeMode === 'white'
                    ? 'bg-white border-slate-200'
                    : 'bg-[#F4EDE0] border-[#DECDB0]'
            }`}>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className={`text-xs shrink-0 ${isDarkSurface ? 'text-slate-300' : 'text-[#6B5E4C]'}`}>{t.reciterLabel}</span>
                  <select
                    value={selectedReciterId}
                    onChange={(e) => {
                      setSelectedReciterId(e.target.value);
                      setIsPlayingAudio(false);
                    }}
                    className="text-xs themed-input border rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-[#8C6819] cursor-pointer w-full sm:w-auto"
                  >
                    {RECITERS.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.style})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end w-full sm:w-auto">
                  {/* Hifz Repeat & Self-Audit Modal Button */}
                  <button
                    onClick={() => setShowHifzModal(true)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs ${getToolbarBtnClass()}`}
                    title={t.hifzRepeat}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>{t.hifzRepeat}</span>
                  </button>

                  {/* Offline Cache Audio Button */}
                  <button
                    onClick={handleCacheSurahAudio}
                    disabled={isAudioCached || isCachingAudio}
                    className={`flex items-center gap-1 px-2 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      isAudioCached
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : getToolbarBtnClass()
                    }`}
                    title={isAudioCached ? t.offlineSaved : t.downloadOffline}
                  >
                    {isAudioCached ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="hidden md:inline">{t.offlineSaved}</span>
                      </>
                    ) : (
                      <>
                        <DownloadCloud className={`w-3.5 h-3.5 ${isCachingAudio ? 'animate-bounce' : ''}`} />
                        <span className="hidden md:inline font-mono">
                          {isCachingAudio ? `${t.savingOffline} ${audioCacheProgress}%` : t.downloadOffline}
                        </span>
                      </>
                    )}
                  </button>

                  {/* Save MP3 directly to phone Downloads folder */}
                  <button
                    onClick={handleSaveSurahToPhone}
                    disabled={isSavingToPhone}
                    className={`flex items-center gap-1 px-2 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer disabled:opacity-60 ${
                      isDarkSurface
                        ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/30'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}
                    title={`${t.saveToPhone} (MP3)`}
                  >
                    <Smartphone className={`w-3.5 h-3.5 ${isSavingToPhone ? 'animate-pulse' : ''}`} />
                    <span className="hidden md:inline font-mono">
                      {isSavingToPhone ? `${t.savingToPhone} ${phoneSaveProgress}%` : t.saveToPhone}
                    </span>
                  </button>

                  {/* Full Offline Audio & Surahs Manager Modal Button */}
                  {onOpenOfflineManager && (
                    <button
                      onClick={onOpenOfflineManager}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer ${getToolbarBtnClass()}`}
                      title={t.offlineModalTitle}
                    >
                      <HardDrive className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.downloadCenter}</span>
                    </button>
                  )}

                  {/* Play / Pause Toggle Button */}
                  <button
                    onClick={toggleAudio}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer"
                  >
                    {isPlayingAudio ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>{t.stopAudio}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>{t.playSurah} {currentSurah.name}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              {audioCacheError && (
                <div className="mt-2 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-400/35 text-rose-300 text-[11px] flex items-center justify-between gap-2">
                  <span>{audioCacheError}</span>
                  <button
                    type="button"
                    onClick={() => setAudioCacheError(null)}
                    className="cursor-pointer p-0.5 hover:opacity-80"
                    aria-label={t.close}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Surahs Index Tab */}
        {activeTab === 'surahs' && (
          <div className="max-w-4xl mx-auto px-4 py-5">
            <div className="relative mb-5">
              <Search className={`w-4 h-4 absolute top-3 ${isRTL ? 'right-3' : 'left-3'} ${isDarkSurface ? 'text-slate-400' : 'text-[#9A8D79]'}`} />
              <input
                type="text"
                placeholder={t.searchSurahPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full ${isRTL ? 'pr-9 pl-4' : 'pl-9 pr-4'} py-2.5 themed-input border rounded-xl text-sm placeholder:opacity-70 focus:outline-hidden focus:ring-1 focus:ring-[#8C6819]`}
              />
            </div>

            <div className="mb-6">
              <h4 className={`text-xs font-bold mb-2 uppercase tracking-wide ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>{t.juzIndexTitle}</h4>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                {JUZ_LIST.map(j => (
                  <button
                    key={j.juz}
                    onClick={() => {
                      setCurrentPage(j.startPage);
                      setActiveTab('mushaf');
                    }}
                    className={`p-2 border rounded-xl ${isRTL ? 'text-right' : 'text-left'} transition-colors cursor-pointer group ${
                      isDarkSurface
                        ? 'themed-subcard hover:border-amber-300/60'
                        : 'bg-[#F3ECE0] hover:bg-[#EAE0CE] border-[#DDD0B7]'
                    }`}
                  >
                    <div className={`text-xs font-bold ${isDarkSurface ? 'text-slate-100 group-hover:text-amber-300' : 'text-[#3D3325] group-hover:text-[#8C6819]'}`}>{j.name}</div>
                    <div className={`text-[10px] truncate ${isDarkSurface ? 'text-slate-300' : 'text-[#786C5A]'}`}>{j.title}</div>
                    <div className={`text-[10px] ${isDarkSurface ? 'text-amber-300/80' : 'text-[#A39682]'}`}>{t.pageWord} {j.startPage}</div>
                  </button>
                ))}
              </div>
            </div>

            <h4 className={`text-xs font-bold mb-2 uppercase tracking-wide ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>{t.surahsListTitle}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredSurahs.map(s => (
                <div
                  key={s.number}
                  onClick={() => {
                    setCurrentPage(s.startPage);
                    setActiveTab('mushaf');
                  }}
                  className={`flex items-center justify-between p-3 border rounded-xl shadow-2xs transition-all cursor-pointer group ${
                    isDarkSurface
                      ? 'themed-card hover:border-amber-300/60'
                      : 'bg-white hover:bg-[#FAF4E8] border-[#E3D9C3] hover:border-[#D4AF37]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
                      isDarkSurface
                        ? 'bg-white/10 border-white/25 text-amber-300'
                        : 'bg-[#F3ECE0] group-hover:bg-[#EBDDC3] border-[#DFCFA8] text-[#8C6819]'
                    }`}>
                      {s.number}
                    </span>
                    <div>
                      <h5 className={`font-bold font-amiri text-base leading-tight ${
                        isDarkSurface ? 'text-slate-100 group-hover:text-amber-300' : 'text-[#2E2820] group-hover:text-[#8C6819]'
                      }`}>
                        {language === 'en' || language === 'fr' ? s.englishName : `${t.surahWord} ${s.name}`}
                      </h5>
                      <span className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#857764]'}`}>
                        {s.englishName} · {s.numberOfAyahs}
                      </span>
                    </div>
                  </div>
                  <div className={`text-xs font-mono font-semibold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                    {s.startPage}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Smart Bookmarks Tab with Multi-category Filters */}
        {activeTab === 'bookmarks' && (
          <div className="max-w-2xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-base font-bold flex items-center gap-2 ${isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'}`}>
                <BookmarkIcon className={`w-5 h-5 fill-current ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <span>{t.smartBookmarksTitle}</span>
              </h3>

              <button
                onClick={() => setShowBookmarkPicker(true)}
                className="px-3 py-1.5 bg-[#8C6819] text-white text-xs font-bold rounded-xl hover:bg-[#725310] transition-colors cursor-pointer"
              >
                {t.addBookmarkHere}
              </button>
            </div>

            {/* Category Filter Controls */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 text-xs">
              <button
                onClick={() => setActiveBookmarkFilter('all')}
                className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  activeBookmarkFilter === 'all'
                    ? 'bg-[#8C6819] text-white'
                    : isDarkSurface
                      ? 'ios-glass-tile text-slate-200'
                      : 'bg-[#F2EBDC] text-[#60503D] hover:bg-[#EAE0CA]'
                }`}
              >
                {t.allFilter} ({bookmarks.length})
              </button>

              {(Object.keys(BOOKMARK_CATEGORIES) as BookmarkCategory[]).map(catKey => {
                const cat = BOOKMARK_CATEGORIES[catKey];
                const count = bookmarks.filter(b => b.category === catKey).length;
                return (
                  <button
                    key={catKey}
                    onClick={() => setActiveBookmarkFilter(catKey)}
                    className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                      activeBookmarkFilter === catKey
                        ? 'bg-[#8C6819] text-white'
                        : isDarkSurface
                          ? 'ios-glass-tile text-slate-200'
                          : 'bg-[#F2EBDC] text-[#60503D] hover:bg-[#EAE0CA]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span>{cat.label} ({count})</span>
                  </button>
                );
              })}
            </div>

            {filteredBookmarks.length === 0 ? (
              <div className={`text-center py-12 border rounded-2xl p-6 ${isDarkSurface ? 'themed-card' : 'bg-white border-[#E3D9C3]'}`}>
                <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3 ${
                  isDarkSurface ? 'bg-white/10 text-amber-300' : 'bg-[#F4EEDF] text-[#8C6819]'
                }`}>
                  <BookmarkIcon className="w-6 h-6" />
                </div>
                <h4 className={`text-sm font-semibold mb-1 ${isDarkSurface ? 'text-slate-100' : 'text-[#3D3325]'}`}>لا توجد فواصل في هذا التصنيف</h4>
                <p className={`text-xs max-w-sm mx-auto mb-4 ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6E5E]'}`}>
                  يمكنك تمييز صفحاتك بفواصل ملونة مخصصة (للورد اليومي، تدبر آية، أو مراجعة الحفظ).
                </p>
                <button
                  onClick={() => setActiveTab('mushaf')}
                  className="px-4 py-2 bg-[#8C6819] text-white text-xs font-semibold rounded-xl hover:bg-[#725310] transition-colors cursor-pointer"
                >
                  العودة للمصحف
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredBookmarks.map(b => {
                  const cat = BOOKMARK_CATEGORIES[b.category] || BOOKMARK_CATEGORIES.general;
                  return (
                    <div
                      key={b.id}
                      onClick={() => {
                        setCurrentPage(b.page);
                        setActiveTab('mushaf');
                      }}
                      className={`flex items-center justify-between p-3.5 border rounded-2xl shadow-2xs transition-all cursor-pointer group ${
                        isDarkSurface
                          ? 'themed-card hover:border-amber-300/60'
                          : 'bg-white hover:bg-[#FAF4E8] border-[#E3D9C3] hover:border-[#D4AF37]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: cat.color }}
                        >
                          <BookmarkIcon className="w-4 h-4 fill-current" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className={`font-bold text-sm ${
                              isDarkSurface ? 'text-slate-100 group-hover:text-amber-300' : 'text-[#2E2820] group-hover:text-[#8C6819]'
                            }`}>
                              سورة {b.surahName} · صفحة {b.page}
                            </h5>
                            <span
                              className="text-[10px] px-2 py-0.5 rounded font-bold text-white"
                              style={{ backgroundColor: cat.color }}
                            >
                              {cat.label}
                            </span>
                          </div>
                          {b.note && (
                            <p className={`text-xs mt-0.5 italic ${isDarkSurface ? 'text-slate-300' : 'text-[#5D4E3C]'}`}>
                              « {b.note} »
                            </p>
                          )}
                          <p className={`text-[10px] mt-0.5 ${isDarkSurface ? 'text-slate-400' : 'text-[#8C7E6A]'}`}>
                            تاريخ الحفظ: {new Date(b.timestamp).toLocaleDateString('ar-EG')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium hidden sm:inline ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>انتقال للصفحة</span>
                        <button
                          onClick={(e) => removeBookmark(b.id, e)}
                          className="p-1.5 text-[#9C8D7B] hover:text-red-500 rounded-md hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="حذف العلامة"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Smart Bookmark Picker Modal */}
      {showBookmarkPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-4">
          <div className={`w-full max-w-md rounded-3xl overflow-hidden text-right ${
            isGlassActive
              ? 'ios-glass-sheet'
              : isDarkSurface
                ? 'bg-[#1C1C20] border border-[#32323A] shadow-2xl'
                : 'bg-[#FAF7F2] border border-[#D5C7AA] shadow-2xl'
          }`}>
            <div className={`border-b px-5 py-3.5 flex items-center justify-between ${
              isDarkSurface ? 'border-white/15' : 'border-[#E3D9C3]/70'
            }`}>
              <div className="flex items-center gap-2">
                <BookmarkIcon className={`w-5 h-5 fill-current ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <h3 className={`text-base font-bold ${isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'}`}>
                  حفظ فاصل لصفحة {currentPage} (سورة {currentSurah.name})
                </h3>
              </div>
              <button
                onClick={() => setShowBookmarkPicker(false)}
                className="p-1.5 rounded-full ios-glass-tile cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-5 space-y-4 text-xs sm:text-sm ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
              <div>
                <label className={`text-xs font-bold block mb-2 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
                  اختر تصنيف ولون الفاصل:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(BOOKMARK_CATEGORIES) as BookmarkCategory[]).map(catKey => {
                    const cat = BOOKMARK_CATEGORIES[catKey];
                    return (
                      <button
                        key={catKey}
                        onClick={() => setBookmarkCategory(catKey)}
                        className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all cursor-pointer ${
                          bookmarkCategory === catKey
                            ? isDarkSurface
                              ? 'border-amber-300 bg-white/20 font-bold shadow-2xs'
                              : 'border-[#8C6819] bg-[#F1E8D2] font-bold shadow-2xs'
                            : isDarkSurface
                              ? 'border-white/15 bg-white/5 hover:bg-white/10'
                              : 'border-[#DFCFA8] bg-white text-[#5E5242] hover:bg-[#FAF6EE]'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className={`text-xs font-bold block mb-1 ${isDarkSurface ? 'text-slate-200' : 'text-[#554737]'}`}>
                  ملاحظة أو تدوين للآية (اختياري):
                </label>
                <input
                  type="text"
                  placeholder="مثال: وقفة تدبر عند قوله تعالى..."
                  value={bookmarkNote}
                  onChange={(e) => setBookmarkNote(e.target.value)}
                  className="w-full p-2.5 themed-input border rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-[#8C6819]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowBookmarkPicker(false)}
                  className="px-4 py-2 border rounded-xl text-xs font-semibold ios-glass-tile cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSaveBookmarkWithCategory}
                  className="px-5 py-2 bg-[#8C6819] hover:bg-[#725310] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  تثبيت الفاصل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Khatmah Planner Modal */}
      <KhatmahPlannerModal
        isOpen={showKhatmahModal}
        onClose={() => setShowKhatmahModal(false)}
        currentPage={currentPage}
        onPageSelect={(p) => {
          handleJumpToPage(p);
          setShowKhatmahModal(false);
        }}
      />

      {/* Reading Analytics & Streaks Modal */}
      <ReadingAnalyticsModal
        isOpen={showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(false)}
      />

      {/* Hifz Repeat & Self-Audit Tool Modal */}
      <HifzRepeatModal
        isOpen={showHifzModal}
        onClose={() => setShowHifzModal(false)}
        currentSurahNumber={currentSurah.number}
      />

      {/* Theme and Typography Modal */}
      <ThemeAndFontSettingsModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        themeMode={themeMode}
        onThemeChange={handleThemeChange}
        quranFont={quranFont}
        onFontChange={handleFontChange}
        fontSize={fontSize}
        onFontSizeChange={handleFontSizeChange}
      />

      {/* Quote Card Generator Modal */}
      <QuoteCardModal
        isOpen={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
        initialAyah={selectedAyahForQuote}
        defaultSurahName={currentSurah.name}
        defaultPage={currentPage}
      />

      {/* Tafseer Modal */}
      {showTafseerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-4">
          <div className={`w-full max-w-xl max-h-[85vh] flex flex-col rounded-3xl overflow-hidden ${
            isGlassActive
              ? 'ios-glass-sheet'
              : isDarkSurface
                ? 'bg-[#1C1C20] border border-[#32323A] shadow-2xl'
                : 'bg-[#FAF7F2] border border-[#D5C7AA] shadow-2xl'
          }`}>
            <div className={`border-b p-4 flex items-center justify-between ${
              isDarkSurface ? 'border-white/15' : 'border-[#E3D9C3]/70'
            }`}>
              <div className="flex items-center gap-2">
                <BookOpen className={`w-5 h-5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
                <h3 className={`text-base font-bold ${isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'}`}>
                  تفسير وبيان سورة {currentSurah.name} (الصفحة {currentPage})
                </h3>
              </div>
              <button
                onClick={() => setShowTafseerModal(false)}
                className="p-1.5 rounded-full ios-glass-tile cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-5 overflow-y-auto space-y-4 text-xs sm:text-sm leading-relaxed ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
              <div className={`p-3.5 border rounded-xl ${isDarkSurface ? 'themed-subcard' : 'bg-[#F2EBDC] border-[#E0D4BA]'}`}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className={`font-bold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>التفسير الميسّر — الصفحة {currentPage}</h4>
                  <span className={`text-[11px] ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>
                    سورة {currentSurah.name} · {currentSurah.revelationType} · {currentSurah.numberOfAyahs} آية · الجزء {currentJuz}
                  </span>
                </div>
              </div>

              {loadingTafseer && (
                <div className="py-10 text-center space-y-2">
                  <div className={`w-7 h-7 mx-auto rounded-full border-2 border-t-transparent animate-spin ${isDarkSurface ? 'border-amber-300' : 'border-[#8C6819]'}`} />
                  <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                    جارٍ جلب التفسير الميسّر لآيات الصفحة {currentPage}...
                  </p>
                </div>
              )}

              {!loadingTafseer && tafseerError && (
                <div className={`p-4 rounded-xl border text-center space-y-3 ${
                  isDarkSurface ? 'bg-rose-500/15 border-rose-400/30 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}>
                  <p className="text-xs">{tafseerError}</p>
                  <button
                    type="button"
                    onClick={() => loadTafseerForPage(currentPage)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-semibold cursor-pointer"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              )}

              {!loadingTafseer && !tafseerError && tafseerItems.length > 0 && (
                <div className="space-y-3">
                  {tafseerItems.map((item) => {
                    const matchedAyah = pageAyahs.find(
                      (a) => a.surahNumber === item.surahNumber && a.numberInSurah === item.numberInSurah
                    );
                    return (
                      <div
                        key={`${item.surahNumber}-${item.numberInSurah}`}
                        className={`p-3.5 border rounded-xl space-y-2 ${isDarkSurface ? 'themed-subcard' : 'bg-white border-[#E3D9C3]'}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            isDarkSurface ? 'bg-amber-400/20 text-amber-200' : 'bg-[#F2EBDC] text-[#8C6819]'
                          }`}>
                            {item.surahName ? `${item.surahName} · ` : ''}آية {toArabicNumerals(item.numberInSurah)}
                          </span>
                        </div>
                        {matchedAyah && (
                          <p className={`font-quran text-base sm:text-lg leading-loose ${isDarkSurface ? 'text-amber-100' : 'text-[#24201D]'}`}>
                            ﴿ {matchedAyah.text} ﴾
                          </p>
                        )}
                        <p className={`text-xs sm:text-sm leading-relaxed ${isDarkSurface ? 'text-slate-200' : 'text-[#4E4334]'}`}>
                          {item.tafseerText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={`p-3 border-t text-left ${isDarkSurface ? 'border-white/15' : 'border-[#E3D9C3]/70'}`}>
              <button
                onClick={() => setShowTafseerModal(false)}
                className="px-4 py-2 bg-[#8C6819] text-white text-xs font-semibold rounded-xl hover:bg-[#725310] transition-colors cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
