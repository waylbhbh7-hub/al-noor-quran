import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  Crosshair,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Volume2,
  Play,
  Pause,
  Bell,
  BellRing,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { POPULAR_CITIES, calculatePrayerTimes, getHijriDate } from '../utils/prayerTimes';
import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { CityLocation } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  ADHAN_TRACKS,
  AdhanPrayerId,
  AdhanReminderSettings,
  getAdhanTrackById,
  loadAdhanReminderSettings,
  playAdhanAudio,
  requestAdhanNotificationPermission,
  saveAdhanReminderSettings,
  stopAdhanAudio,
  subscribeAdhanState,
  triggerTestAdhanAlert,
  unlockAdhanAudio,
} from '../utils/adhanScheduler';

export const PrayerTimesSection: React.FC = () => {
  const { themeMode, isDarkSurface } = useTheme();
  const { t, language, isRTL } = useLanguage();
  const locale = language === 'en' ? 'en-US' : language === 'fr' ? 'fr-FR' : language === 'ur' ? 'ur-PK' : 'ar-EG';
  const [selectedCity, setSelectedCity] = useState<CityLocation>(() => {
    const saved = localStorage.getItem('alnoor_city');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return EGYPT_GOVERNORATES[0];
      }
    }
    return EGYPT_GOVERNORATES[0];
  });

  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  const [reminderSettings, setReminderSettings] = useState<AdhanReminderSettings>(() =>
    loadAdhanReminderSettings()
  );
  const [selectedAdhanId, setSelectedAdhanId] = useState<string>(
    () => loadAdhanReminderSettings().selectedAdhanId
  );
  const [isPlayingAdhan, setIsPlayingAdhan] = useState<boolean>(false);
  const [isLoadingAdhan, setIsLoadingAdhan] = useState<boolean>(false);
  const [adhanError, setAdhanError] = useState<string | null>(null);
  const [reminderFeedback, setReminderFeedback] = useState<string | null>(null);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return subscribeAdhanState((s) => {
      setIsPlayingAdhan(s.isPlaying);
      setIsLoadingAdhan(s.isLoading);
      setAdhanError(s.error);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('alnoor_city', JSON.stringify(selectedCity));
  }, [selectedCity]);

  const prayers = calculatePrayerTimes(
    currentTime,
    selectedCity.latitude,
    selectedCity.longitude,
    selectedCity.timezone
  );

  const hijri = getHijriDate(currentTime);

  const nowMs = currentTime.getTime();
  let nextPrayer = prayers.find(p => p.timestamp > nowMs);
  if (!nextPrayer) {
    nextPrayer = prayers[0];
  }

  let diffMs = (nextPrayer?.timestamp ?? 0) - nowMs;
  if (diffMs < 0) {
    diffMs += 24 * 60 * 60 * 1000;
  }

  const hoursRemaining = Math.floor(diffMs / (1000 * 60 * 60));
  const minutesRemaining = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const secondsRemaining = Math.floor((diffMs % (1000 * 60)) / 1000);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('المتصفح لا يدعم تحديد الموقع الجغرافي');
      return;
    }
    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = Math.round(pos.coords.latitude * 1000) / 1000;
        const lng = Math.round(pos.coords.longitude * 1000) / 1000;
        const tz = -new Date().getTimezoneOffset() / 60;

        const customLocation: CityLocation = {
          name: 'موقعي الحالي',
          country: 'إحداثيات GPS',
          latitude: lat,
          longitude: lng,
          timezone: tz,
        };
        setSelectedCity(customLocation);
      },
      () => {
        setIsLocating(false);
        setLocationError(t.prayerGpsError);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const getPrayerIcon = (id: string) => {
    switch (id) {
      case 'fajr': return Sunrise;
      case 'sunrise': return Sun;
      case 'dhuhr': return Sun;
      case 'asr': return Sun;
      case 'maghrib': return Sunset;
      case 'isha': return Moon;
      default: return Clock;
    }
  };

  const currentAdhan = getAdhanTrackById(selectedAdhanId);

  const updateReminderSettings = (patch: Partial<AdhanReminderSettings>) => {
    const updated: AdhanReminderSettings = {
      ...reminderSettings,
      ...patch,
      enabledPrayers: patch.enabledPrayers
        ? { ...patch.enabledPrayers }
        : { ...reminderSettings.enabledPrayers },
    };
    setReminderSettings(updated);
    saveAdhanReminderSettings(updated);
  };

  const handleToggleReminders = async () => {
    setReminderFeedback(null);
    if (!reminderSettings.enabled) {
      unlockAdhanAudio();
      const perm = await requestAdhanNotificationPermission();
      setNotifPerm(perm);
      updateReminderSettings({ enabled: true });
      if (perm === 'granted') {
        setReminderFeedback('تم تفعيل تذكير الأذان والإشعارات وتشغيل الصوت في الخلفية بنجاح.');
      } else if (perm === 'denied') {
        setReminderFeedback('تم تفعيل التنبيه داخل التطبيق. لإشعارات شريط الهاتف اسمح بالإشعارات من إعدادات المتصفح/الهاتف.');
      } else {
        setReminderFeedback('تم تفعيل تذكير الأذان وتشغيله أثناء عمل التطبيق.');
      }
    } else {
      updateReminderSettings({ enabled: false });
      setReminderFeedback('تم إيقاف تذكير الأذان التلقائي.');
    }
  };

  const handleTestAdhanAndNotification = async () => {
    setReminderFeedback(null);
    unlockAdhanAudio();
    const perm = await requestAdhanNotificationPermission();
    setNotifPerm(perm);
    const { notified, played } = await triggerTestAdhanAlert(selectedAdhanId);
    if (notified && played) {
      setReminderFeedback('تم إرسال الإشعار وتشغيل الأذان بنجاح! يمكنك إيقافه من الزر بالأعلى.');
    } else if (played) {
      setReminderFeedback('تم تشغيل صوت الأذان بنجاح (ولظهور إشعار الهاتف تأكد من السماح بإذن الإشعارات).');
    } else {
      setReminderFeedback('تمت تجربة التنبيه. تأكد من رفع الصوت والسماح بالتشغيل التلقائي.');
    }
  };

  const toggleAdhanPlayback = async () => {
    setAdhanError(null);
    if (isPlayingAdhan) {
      stopAdhanAudio();
      return;
    }
    await playAdhanAudio(selectedAdhanId, currentAdhan.name);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 select-text">

      {/* Top Banner & Date Info */}
      <div
        className={`border rounded-2xl p-4 sm:p-5 shadow-xs mb-6 transition-all ${
          themeMode === 'glass'
            ? 'themed-card'
            : themeMode === 'dark'
              ? 'bg-[#1D1D22] border-zinc-800'
              : themeMode === 'white'
                ? 'bg-white border-slate-200'
                : 'bg-[#FAF5EA] border-[#E3D8C2]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                themeMode === 'glass'
                  ? 'bg-amber-400/20 border-amber-300/35 text-amber-200'
                  : isDarkSurface
                    ? 'bg-zinc-800 border-zinc-700 text-amber-400'
                    : 'bg-[#F0E4CE] border-[#DFCFA8] text-[#8C6819]'
              }`}
            >
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className={`text-base sm:text-lg font-bold font-amiri ${isDarkSurface ? 'text-white' : 'text-[#24201D]'}`}>
                {hijri.formatted}
              </h2>
              <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                {t.prayerCorresponding} {currentTime.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <select
                value={selectedCity.name}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'gps') {
                    handleDetectLocation();
                  } else {
                    const egyptMatch = EGYPT_GOVERNORATES.find(c => c.name === val);
                    if (egyptMatch) {
                      setSelectedCity(egyptMatch);
                      return;
                    }
                    const popMatch = POPULAR_CITIES.find(c => c.name === val);
                    if (popMatch) setSelectedCity(popMatch);
                  }
                }}
                className={`w-full text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-hidden cursor-pointer border ${
                  themeMode === 'glass'
                    ? 'themed-input'
                    : isDarkSurface
                      ? 'bg-[#25252C] border-zinc-700 text-slate-100'
                      : 'bg-white border-[#D5C7AA] text-[#3D3325] focus:ring-1 focus:ring-[#8C6819]'
                }`}
              >
                {selectedCity.name === 'موقعي الحالي' && (
                  <option value="gps">موقعي الحالي (GPS)</option>
                )}

                <optgroup label={t.prayerEgyptGroup}>
                  {EGYPT_GOVERNORATES.map(c => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>

                <optgroup label={t.prayerOtherGroup}>
                  {POPULAR_CITIES.map(c => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.country})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <button
              onClick={handleDetectLocation}
              disabled={isLocating}
              className={`p-2.5 border rounded-xl transition-colors cursor-pointer shrink-0 ${
                themeMode === 'glass'
                  ? 'ios-glass-tile text-amber-200'
                  : isDarkSurface
                    ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-amber-400'
                    : 'bg-[#F2EBDC] hover:bg-[#EAE0CE] border-[#DDD0B7] text-[#8C6819]'
              }`}
              title="تحديد موقعي التلقائي عبر الـ GPS"
            >
              <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {locationError && (
          <p className={`text-xs mt-2 text-center ${isDarkSurface ? 'text-amber-300' : 'text-amber-800'}`}>
            {locationError}
          </p>
        )}
      </div>

      {/* Real-time Egyptian Clock & Next Prayer Hero Box */}
      {nextPrayer && (
        <div
          className={`relative overflow-hidden rounded-2xl p-6 sm:p-8 shadow-lg mb-8 border ${
            themeMode === 'glass'
              ? 'glass-card-surface text-white border-white/30'
              : 'bg-gradient-to-r from-[#2A241E] to-[#3B3229] text-[#FAF5EA] border-[#4D4236]'
          }`}
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-2xl pointer-events-none" />

          <div className={`relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center ${isRTL ? 'md:text-right' : 'md:text-left'}`}>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D4AF37]/20 border border-[#D4AF37]/30 rounded-full text-xs text-[#E8C868] mb-3">
                <Clock className="w-3.5 h-3.5" />
                <span>{t.prayerHeroBadge}</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold font-amiri text-white mb-1">
                {t.prayerLabel} {nextPrayer.name}
              </h3>
              <p className="text-sm text-[#C9BAA3]">
                {t.prayerAdhanAt} <span className="font-bold font-mono text-white text-base">{nextPrayer.timeStr}</span> ({selectedCity.name})
              </p>
              <div className="mt-2 text-xs text-[#E8C868] flex items-center justify-center md:justify-start gap-1 font-mono">
                <span>{t.prayerCurrentTime} </span>
                <span className="font-bold">
                  {currentTime.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </div>

            <div
              className={`flex items-center gap-2 sm:gap-3 px-5 py-3.5 rounded-2xl border ${
                themeMode === 'glass'
                  ? 'bg-white/10 backdrop-blur-md border-white/25'
                  : 'bg-black/25 border-white/10'
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-[#F4DE9C]">
                  {String(hoursRemaining).padStart(2, '0')}
                </span>
                <span className="text-[10px] text-slate-300">{t.prayerHours}</span>
              </div>
              <span className="text-xl font-bold text-[#D4AF37]">:</span>
              <div className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-[#F4DE9C]">
                  {String(minutesRemaining).padStart(2, '0')}
                </span>
                <span className="text-[10px] text-slate-300">{t.prayerMinutes}</span>
              </div>
              <span className="text-xl font-bold text-[#D4AF37]">:</span>
              <div className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-[#F4DE9C]">
                  {String(secondsRemaining).padStart(2, '0')}
                </span>
                <span className="text-[10px] text-slate-300">{t.prayerSeconds}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prayer Times Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {prayers.map(p => {
          const Icon = getPrayerIcon(p.id);
          const isNext = p.id === nextPrayer?.id;

          return (
            <div
              key={p.id}
              className={`p-4 rounded-2xl border text-center transition-all ${
                isNext
                  ? themeMode === 'glass'
                    ? 'glass-card-surface border-amber-300/60 ring-2 ring-amber-300/25 -translate-y-1'
                    : isDarkSurface
                      ? 'bg-[#26221A] border-amber-500/60 ring-2 ring-amber-500/20 shadow-md -translate-y-1'
                      : 'bg-[#FAF2DE] border-[#C59B27] ring-2 ring-[#C59B27]/20 shadow-md -translate-y-1'
                  : themeMode === 'glass'
                    ? 'themed-subcard hover:border-white/35'
                    : isDarkSurface
                      ? 'bg-[#1D1D22] border-zinc-800 hover:border-zinc-700'
                      : 'bg-white border-[#E3D9C3] hover:border-[#D5C7AA]'
              }`}
            >
              <div
                className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2 ${
                  themeMode === 'glass'
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                    : isDarkSurface
                      ? 'bg-zinc-800 text-amber-400'
                      : 'bg-[#F3ECE0] text-[#8C6819]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <h4
                className={`text-base font-bold font-amiri mb-1 ${
                  isNext
                    ? isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'
                    : isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'
                }`}
              >
                {p.name}
              </h4>

              <div className={`text-sm font-bold font-mono ${isDarkSurface ? 'text-white' : 'text-[#4A3F30]'}`}>
                {p.timeStr}
              </div>

              {isNext && (
                <span
                  className={`inline-block mt-2 text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                    themeMode === 'glass'
                      ? 'bg-amber-400/25 text-amber-200 border border-amber-300/35'
                      : isDarkSurface
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'text-[#8C6819] bg-[#EFE4CB]'
                  }`}
                >
                  {t.prayerNextBadge}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Adhan Audio Player */}
      <div
        className={`p-4 border rounded-2xl shadow-xs mb-6 ${
          themeMode === 'glass'
            ? 'themed-card'
            : themeMode === 'dark'
              ? 'bg-[#1D1D22] border-zinc-800'
              : themeMode === 'white'
                ? 'bg-white border-slate-200'
                : 'bg-[#F5EDE0] border-[#DFCFA8]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                themeMode === 'glass'
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : isDarkSurface
                    ? 'bg-zinc-800 text-amber-400'
                    : 'bg-[#EAE0CA] text-[#8C6819]'
              }`}
            >
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className={`text-xs sm:text-sm font-bold ${isDarkSurface ? 'text-slate-100' : 'text-[#2E2820]'}`}>
                {t.prayerAdhanTitle}
              </h4>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                {currentAdhan.narrator}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedAdhanId}
              onChange={(e) => {
                const nextId = e.target.value;
                stopAdhanAudio();
                setSelectedAdhanId(nextId);
                updateReminderSettings({ selectedAdhanId: nextId });
                setAdhanError(null);
              }}
              className={`text-xs rounded-xl px-2.5 py-2 focus:outline-hidden cursor-pointer flex-1 sm:flex-initial border ${
                themeMode === 'glass'
                  ? 'themed-input'
                  : isDarkSurface
                    ? 'bg-[#25252C] border-zinc-700 text-slate-100'
                    : 'bg-white border-[#D5C7AA] text-[#3D3325] focus:ring-1 focus:ring-[#8C6819]'
              }`}
            >
              {ADHAN_TRACKS.map(track => (
                <option key={track.id} value={track.id}>
                  {track.name}
                </option>
              ))}
            </select>

            <button
              onClick={toggleAdhanPlayback}
              disabled={isLoadingAdhan}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer shrink-0 disabled:opacity-60 ${
                themeMode === 'glass'
                  ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40 backdrop-blur-md'
                  : 'bg-[#8C6819] hover:bg-[#725310] text-white'
              }`}
            >
              {isPlayingAdhan ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>{t.prayerStopAdhan}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isLoadingAdhan ? (language === 'en' ? 'Loading...' : 'جارٍ التحميل...') : t.prayerPlayAdhan}</span>
                </>
              )}
            </button>
          </div>
        </div>
        {adhanError && (
          <p className={`mt-2.5 text-xs rounded-lg px-3 py-2 border ${
            isDarkSurface
              ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}>
            {adhanError}
          </p>
        )}
      </div>

      {/* Adhan Background Reminder & Mobile Notification Card */}
      <div
        className={`p-4 sm:p-5 border rounded-2xl shadow-xs mb-6 space-y-4 ${
          themeMode === 'glass'
            ? 'themed-card'
            : themeMode === 'dark'
              ? 'bg-[#1D1D22] border-zinc-800'
              : themeMode === 'white'
                ? 'bg-white border-slate-200'
                : 'bg-[#FAF5EA] border-[#DFCFA8]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                reminderSettings.enabled
                  ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-400/35'
                  : isDarkSurface
                    ? 'bg-zinc-800 text-amber-300'
                    : 'bg-[#EAE0CA] text-[#8C6819]'
              }`}
            >
              {reminderSettings.enabled ? <BellRing className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
            </div>
            <div>
              <h4 className={`text-xs sm:text-sm font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                تذكير الأذان والإشعارات في الخلفية
              </h4>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                إشعار تلقائي على الهاتف + تشغيل صوت الأذان أوفلاين فور دخول الوقت
              </p>
            </div>
          </div>

          <button
            onClick={handleToggleReminders}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              reminderSettings.enabled
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : isDarkSurface
                  ? 'bg-amber-400/25 hover:bg-amber-400/35 text-amber-100 border border-amber-300/40'
                  : 'bg-[#8C6819] hover:bg-[#725310] text-white'
            }`}
          >
            {reminderSettings.enabled ? 'مفعّل — إيقاف' : 'تفعيل الأذان والإشعارات'}
          </button>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Pre-Adhan Reminder Time */}
          <div
            className={`p-3 rounded-xl border space-y-2 ${
              isDarkSurface ? 'bg-white/5 border-white/10' : 'bg-white border-[#E3D9C3]'
            }`}
          >
            <span className={`font-bold block ${isDarkSurface ? 'text-slate-200' : 'text-[#3D3325]'}`}>
              التذكير قبل موعد الأذان:
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {([0, 5, 10, 15] as const).map((mins) => (
                <button
                  key={mins}
                  onClick={() => updateReminderSettings({ preReminderMinutes: mins })}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    reminderSettings.preReminderMinutes === mins
                      ? isDarkSurface
                        ? 'bg-amber-400/25 border-amber-300/60 text-amber-100'
                        : 'bg-[#EFE3C8] border-[#8C6819] text-[#8C6819]'
                      : isDarkSurface
                        ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        : 'bg-[#FAF7F2] border-[#DFCFA8] text-[#6B5E4C]'
                  }`}
                >
                  {mins === 0 ? 'بدون' : `${mins} د`}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Toggle & Test Button */}
          <div
            className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
              isDarkSurface ? 'bg-white/5 border-white/10' : 'bg-white border-[#E3D9C3]'
            }`}
          >
            <label className="flex items-center justify-between cursor-pointer gap-2">
              <span className={`font-bold ${isDarkSurface ? 'text-slate-200' : 'text-[#3D3325]'}`}>
                تشغيل صوت الأذان تلقائياً بالخلفية
              </span>
              <input
                type="checkbox"
                checked={reminderSettings.playSound}
                onChange={(e) => {
                  if (e.target.checked) unlockAdhanAudio();
                  updateReminderSettings({ playSound: e.target.checked });
                }}
                className="w-4 h-4 accent-[#8C6819] cursor-pointer"
              />
            </label>
            <button
              onClick={handleTestAdhanAndNotification}
              className={`w-full py-1.5 rounded-lg text-[11px] font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                isDarkSurface
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/40 text-emerald-200'
                  : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>تجربة الإشعار والأذان الآن</span>
            </button>
          </div>
        </div>

        {/* Per-Prayer Toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'fajr', label: 'الفجر' },
              { id: 'dhuhr', label: 'الظهر' },
              { id: 'asr', label: 'العصر' },
              { id: 'maghrib', label: 'المغرب' },
              { id: 'isha', label: 'العشاء' },
            ] as { id: AdhanPrayerId; label: string }[]
          ).map((pr) => {
            const active = reminderSettings.enabledPrayers[pr.id];
            return (
              <button
                key={pr.id}
                onClick={() =>
                  updateReminderSettings({
                    enabledPrayers: {
                      ...reminderSettings.enabledPrayers,
                      [pr.id]: !active,
                    },
                  })
                }
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? isDarkSurface
                      ? 'bg-amber-400/20 border-amber-300/50 text-amber-100'
                      : 'bg-[#EFE3C8] border-[#C59B27] text-[#6B4E10]'
                    : isDarkSurface
                      ? 'bg-white/5 border-white/10 text-slate-400 line-through'
                      : 'bg-white border-[#E3D9C3] text-[#9A8C78] line-through'
                }`}
              >
                {pr.label}
              </button>
            );
          })}
          <span className={`text-[10px] mr-auto ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>
            حالة الإشعارات:{' '}
            {notifPerm === 'granted'
              ? 'مسموح ✅'
              : notifPerm === 'denied'
                ? 'مرفوض (اسمح من إعدادات الهاتف)'
                : notifPerm === 'unsupported'
                  ? 'غير مدعوم'
                  : 'لم يُطلب بعد'}
          </span>
        </div>

        {reminderFeedback && (
          <div
            className={`p-2.5 rounded-xl border text-[11px] flex items-center gap-2 ${
              isDarkSurface
                ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {notifPerm === 'denied' ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            )}
            <span>{reminderFeedback}</span>
          </div>
        )}

        <p className={`text-[10px] leading-relaxed ${isDarkSurface ? 'text-slate-400' : 'text-[#7A6C58]'}`}>
          ملاحظة: يعمل صوت الأذان والإشعارات في الخلفية وأثناء قفل الشاشة ما دام التطبيق أو المتصفح مفتوحاً في الخلفية، ومع ذلك قد تمنع بعض أنظمة الهاتف الإشعارات عند إغلاق التطبيق تماماً من الذاكرة.
        </p>
      </div>

      {/* Egyptian General Authority of Survey Note */}
      <div
        className={`p-4 border rounded-2xl text-center text-xs space-y-1 ${
          themeMode === 'glass'
            ? 'themed-subcard text-slate-300'
            : isDarkSurface
              ? 'bg-[#1A1A1F] border-zinc-800 text-zinc-400'
              : 'bg-[#F2EBDC] border-[#DDD0B7] text-[#7A6C58]'
        }`}
      >
        <p className={`font-semibold ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
          ﴿ إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا ﴾
        </p>
        <p>
          {t.prayerAuthorityNote}
        </p>
        <p className={`text-[11px] ${isDarkSurface ? 'text-slate-400' : 'text-[#8C7A65]'}`}>
          {t.prayerOfflineNote}
        </p>
      </div>
    </div>
  );
};
