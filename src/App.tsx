import React, { useState, useEffect, useRef } from 'react';
import { AppTab } from './types';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { QuranViewer } from './components/QuranViewer';
import { AzkarSection } from './components/AzkarSection';
import { TasbeehSection } from './components/TasbeehSection';
import { PrayerTimesSection } from './components/PrayerTimesSection';
import { QiblaCompass } from './components/QiblaCompass';
import { SettingsSection } from './components/SettingsSection';
import { DeviceWidgetModal } from './components/DeviceWidgetModal';
import { StandaloneWidgetView } from './components/StandaloneWidgetView';
import { HomeWidgetsBanner } from './components/HomeWidgetsBanner';
import { AdhanAlertBanner } from './components/AdhanAlertBanner';
import { OfflineManagerModal } from './components/OfflineManagerModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ApkDownloadModal } from './components/ApkDownloadModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GlassControlCenter } from './components/GlassControlCenter';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { initOfflineQuran } from './utils/offlineQuranDB';
import { triggerApkDownload } from './utils/apkDownload';
import { startAdhanScheduler } from './utils/adhanScheduler';
import { WifiOff, Smartphone, ShieldCheck, HardDrive, SlidersHorizontal } from 'lucide-react';
import { SURAHS } from './data/surahs';

function AppShell() {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const { t, dir } = useLanguage();
  const isGlassActive = glassMenus || themeMode === 'glass';

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as AppTab | null;
      if (tabParam && ['quran', 'azkar', 'tasbeeh', 'prayer', 'qibla', 'settings'].includes(tabParam)) {
        return tabParam;
      }
    }
    const saved = localStorage.getItem('alnoor_active_tab') as AppTab;
    return saved && ['quran', 'azkar', 'tasbeeh', 'prayer', 'qibla', 'settings'].includes(saved)
      ? saved
      : 'quran';
  });

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [showOfflineManagerModal, setShowOfflineManagerModal] = useState(false);
  const [showApkDownloadModal, setShowApkDownloadModal] = useState(false);
  const [apkAutoStarted, setApkAutoStarted] = useState(false);
  const [showControlCenter, setShowControlCenter] = useState(false);

  const handleDownloadApkNow = () => {
    triggerApkDownload();
    setApkAutoStarted(true);
    setShowApkDownloadModal(true);
  };
  const [selectedReciterId, setSelectedReciterId] = useState<string>(() => {
    return localStorage.getItem('alnoor_selected_reciter') || 'mishary';
  });

  // Pre-load all 604 pages of the Holy Quran completely offline on initial app start
  useEffect(() => {
    initOfflineQuran().catch(err => console.warn('Offline bundle pre-cache:', err));
  }, []);

  // Run global Adhan reminder & background notification scheduler on every tab
  useEffect(() => {
    return startAdhanScheduler();
  }, []);

  // Store last scroll position for each tab so user returns to the exact location they left
  const tabScrollPositionsRef = useRef<Record<AppTab, number>>({
    quran: 0,
    azkar: 0,
    tasbeeh: 0,
    prayer: 0,
    qibla: 0,
    settings: 0,
  });

  const isTransitioningRef = useRef(false);

  // Standalone Widget Mode (when opened via shortcut or URL query e.g. ?widget=prayer)
  const [standaloneWidget, setStandaloneWidget] = useState<'prayer' | 'ayah' | 'azkar' | 'khatmah' | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const w = params.get('widget');
      if (w && ['prayer', 'ayah', 'azkar', 'khatmah'].includes(w)) {
        return w as 'prayer' | 'ayah' | 'azkar' | 'khatmah';
      }
    }
    return null;
  });

  const [showDeviceWidgetModal, setShowDeviceWidgetModal] = useState(false);

  // Sync standalone widget mode when user presses browser Back/Forward
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const w = params.get('widget');
      if (w && ['prayer', 'ayah', 'azkar', 'khatmah'].includes(w)) {
        setStandaloneWidget(w as 'prayer' | 'ayah' | 'azkar' | 'khatmah');
      } else {
        setStandaloneWidget(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    localStorage.setItem('alnoor_active_tab', activeTab);
  }, [activeTab]);

  // Keep scroll position updated for the currently active tab
  useEffect(() => {
    const handleScroll = () => {
      if (!isTransitioningRef.current) {
        const currentY = window.scrollY || document.documentElement.scrollTop || 0;
        tabScrollPositionsRef.current[activeTab] = currentY;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeTab]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  /**
   * Handle Tab Navigation:
   * 1. Clicking a different tab -> switches tab AND returns to where the user was previously standing.
   * 2. Clicking the currently active tab again -> scrolls smoothly back to the very beginning/top of the page.
   */
  const handleTabChange = (targetTab: AppTab) => {
    if (targetTab === activeTab) {
      tabScrollPositionsRef.current[targetTab] = 0;

      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
      document.body.scrollTo({ top: 0, behavior: 'smooth' });

      window.dispatchEvent(
        new CustomEvent('alnoor:scroll-to-top', { detail: { tab: targetTab } })
      );
    } else {
      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
      tabScrollPositionsRef.current[activeTab] = currentScroll;

      isTransitioningRef.current = true;
      setActiveTab(targetTab);

      const savedScroll = tabScrollPositionsRef.current[targetTab] || 0;

      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScroll, behavior: 'instant' });
        document.documentElement.scrollTop = savedScroll;
        document.body.scrollTop = savedScroll;

        setTimeout(() => {
          window.scrollTo({ top: savedScroll, behavior: 'instant' });
          document.documentElement.scrollTop = savedScroll;
          document.body.scrollTop = savedScroll;
          isTransitioningRef.current = false;
        }, 30);
      });
    }
  };

  const handleJumpToSurahFromOffline = (surahNumber: number) => {
    const s = SURAHS.find(sur => sur.number === surahNumber);
    if (s) {
      localStorage.setItem('alnoor_last_page', s.startPage.toString());
    }
    handleTabChange('quran');
  };

  if (standaloneWidget) {
    return (
      <StandaloneWidgetView
        widgetType={standaloneWidget}
        onSwitchWidget={(nextType) => {
          setStandaloneWidget(nextType);
          window.history.replaceState({}, '', `?widget=${nextType}`);
        }}
        onOpenFullApp={() => {
          setStandaloneWidget(null);
          window.history.replaceState({}, '', window.location.pathname);
        }}
      />
    );
  }

  const getRootBgClass = () => {
    if (themeMode === 'glass') return 'bg-transparent text-slate-100';
    if (themeMode === 'dark') return 'bg-[#121215] text-[#F4F4F5]';
    if (themeMode === 'white') return 'bg-[#F8FAFC] text-[#0F172A]';
    return 'bg-[#FAF7F2] text-[#24201D]';
  };

  const getFooterClass = () => {
    if (isGlassActive) {
      return `ios-glass-bar border-t ${isDarkSurface ? 'text-slate-300' : 'text-[#5A4D3B]'}`;
    }
    if (themeMode === 'dark') {
      return 'border-t border-[#2E2E36] bg-[#18181B] text-zinc-400';
    }
    if (themeMode === 'white') {
      return 'border-t border-slate-200 bg-white text-slate-600';
    }
    return 'border-t border-[#E8DEC7] bg-[#F5EDE0] text-[#7A6C58]';
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-[#E5D7B7] selection:text-[#24201D] pb-20 md:pb-0 relative transition-colors duration-200 ${getRootBgClass()}`}>
      {/* Fixed Liquid Glass Ambient Wallpaper Mesh */}
      {themeMode === 'glass' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none glass-wallpaper-mesh"
        />
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Offline Status Notice */}
        {!isOnline && (
          <div className="bg-[#B8860B]/95 backdrop-blur-md text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-1.5 shadow-xs" dir={dir}>
            <WifiOff className="w-3.5 h-3.5" />
            <span>{t.offlineBanner}</span>
          </div>
        )}

        {/* Primary Top Bar */}
        <Navbar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onOpenDeviceWidgetModal={() => setShowDeviceWidgetModal(true)}
          onOpenOfflineManager={() => setShowOfflineManagerModal(true)}
          onOpenApkModal={handleDownloadApkNow}
          onOpenControlCenter={() => setShowControlCenter(true)}
        />

        {/* Global Adhan & Pre-Prayer Reminder Alert Banner */}
        <AdhanAlertBanner />

        {/* Main App Views */}
        <main className="flex-1">
          <div
            id="tab-panel-quran"
            className={activeTab === 'quran' ? 'block' : 'hidden'}
            style={{ display: activeTab === 'quran' ? 'block' : 'none' }}
          >
            <HomeWidgetsBanner
              onNavigateTab={handleTabChange}
              onJumpToQuranPage={(page) => {
                localStorage.setItem('alnoor_last_page', page.toString());
                handleTabChange('quran');
              }}
              onOpenWidgetModal={() => setShowDeviceWidgetModal(true)}
            />
            <QuranViewer onOpenOfflineManager={() => setShowOfflineManagerModal(true)} />
          </div>
          <div
            id="tab-panel-azkar"
            className={activeTab === 'azkar' ? 'block' : 'hidden'}
            style={{ display: activeTab === 'azkar' ? 'block' : 'none' }}
          >
            <AzkarSection />
          </div>
          <div
            id="tab-panel-tasbeeh"
            className={activeTab === 'tasbeeh' ? 'block' : 'hidden'}
            style={{ display: activeTab === 'tasbeeh' ? 'block' : 'none' }}
          >
            <TasbeehSection />
          </div>
          <div
            id="tab-panel-prayer"
            className={activeTab === 'prayer' ? 'block' : 'hidden'}
            style={{ display: activeTab === 'prayer' ? 'block' : 'none' }}
          >
            <PrayerTimesSection />
          </div>
          <div
            id="tab-panel-qibla"
            className={activeTab === 'qibla' ? 'block' : 'hidden'}
            style={{ display: activeTab === 'qibla' ? 'block' : 'none' }}
          >
            <QiblaCompass />
          </div>
          <div
            id="tab-panel-settings"
            className={activeTab === 'settings' ? 'block' : 'hidden'}
            style={{ display: activeTab === 'settings' ? 'block' : 'none' }}
          >
            <SettingsSection
              onOpenWidgetModal={() => setShowDeviceWidgetModal(true)}
              onOpenOfflineManager={() => setShowOfflineManagerModal(true)}
              onOpenApkModal={() => {
                setApkAutoStarted(false);
                setShowApkDownloadModal(true);
              }}
              onOpenControlCenter={() => setShowControlCenter(true)}
            />
          </div>
        </main>

        {/* iPhone Frosted Glass Control Center Menu */}
        <GlassControlCenter
          isOpen={showControlCenter}
          onClose={() => setShowControlCenter(false)}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onOpenOfflineManager={() => setShowOfflineManagerModal(true)}
          onOpenDeviceWidgetModal={() => setShowDeviceWidgetModal(true)}
          onOpenApkModal={handleDownloadApkNow}
        />

        {/* Device Home Screen & Wallpaper Widget Modal */}
        <DeviceWidgetModal
          isOpen={showDeviceWidgetModal}
          onClose={() => setShowDeviceWidgetModal(false)}
          onOpenWidgetStandalone={(type) => {
            setStandaloneWidget(type);
            window.history.pushState({}, '', `?widget=${type}`);
          }}
        />

        {/* Offline Audio & Quran Storage Manager Modal */}
        <OfflineManagerModal
          isOpen={showOfflineManagerModal}
          onClose={() => setShowOfflineManagerModal(false)}
          selectedReciterId={selectedReciterId}
          onSelectReciter={(id) => {
            setSelectedReciterId(id);
            localStorage.setItem('alnoor_selected_reciter', id);
          }}
          onJumpToSurah={handleJumpToSurahFromOffline}
          onOpenApkModal={handleDownloadApkNow}
        />

        {/* Android APK Download & Installation Modal */}
        <ApkDownloadModal
          isOpen={showApkDownloadModal}
          downloadAutoStarted={apkAutoStarted}
          onClose={() => {
            setShowApkDownloadModal(false);
            setApkAutoStarted(false);
          }}
          onOpenPWAInstall={() => {
            const btn = document.querySelector('[data-pwa-install-trigger]') as HTMLElement;
            if (btn) btn.click();
          }}
        />

        {/* Floating Offline Notification */}
        <OfflineIndicator />

        {/* PWA Floating Install Banner */}
        <PWAInstallBanner onOpenApkModal={handleDownloadApkNow} />

        {/* Editorial Footer */}
        <footer className={`hidden md:block py-6 px-8 text-center text-xs transition-colors ${getFooterClass()}`}>
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className={`flex items-center gap-2 font-amiri text-sm font-bold ${isDarkSurface ? 'text-amber-100' : 'text-[#3D3325]'}`}>
              <span>{t.appName}</span>
              <span>·</span>
              <span className={`text-xs font-sans font-normal ${isDarkSurface ? 'text-slate-300' : 'text-[#8C7A65]'}`}>{t.footerTagline}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowControlCenter(true)}
                className={`flex items-center gap-1 text-xs hover:underline font-bold cursor-pointer ${
                  isDarkSurface ? 'text-sky-300' : 'text-[#8C6819]'
                }`}
                title={t.controlCenterTitle}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t.glassMode}</span>
              </button>
              <span>·</span>
              <button
                onClick={handleDownloadApkNow}
                className={`flex items-center gap-1 text-xs hover:underline font-bold cursor-pointer ${
                  isDarkSurface ? 'text-emerald-400' : 'text-emerald-700'
                }`}
                title={t.downloadApk}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{t.downloadApk}</span>
              </button>
              <span>·</span>
              <button
                onClick={() => setShowOfflineManagerModal(true)}
                className={`flex items-center gap-1 text-xs hover:underline font-bold cursor-pointer ${
                  isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                }`}
                title={t.offlineCenter}
              >
                <HardDrive className="w-3.5 h-3.5" />
                <span>{t.offlineCenter}</span>
              </button>
              <span>·</span>
              <button
                onClick={() => handleTabChange('settings')}
                className={`flex items-center gap-1 text-xs hover:underline font-bold cursor-pointer ${
                  isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                }`}
                title={t.supervision}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.developedBy}</span>
              </button>
            </div>
          </div>
        </footer>

        {/* Mobile Native App Bottom Navigation */}
        <MobileBottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </LanguageProvider>
  );
}
