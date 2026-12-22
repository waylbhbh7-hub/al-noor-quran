import { EGYPT_GOVERNORATES } from '../data/egyptGovernorates';
import { CityLocation } from '../types';
import { calculatePrayerTimes } from './prayerTimes';

export type AdhanPrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface AdhanTrack {
  id: string;
  name: string;
  narrator: string;
  localUrl: string;
  remoteUrl: string;
}

export const ADHAN_TRACKS: AdhanTrack[] = [
  {
    id: 'rifat',
    name: 'أذان الشيخ محمد رفعت',
    narrator: 'إذاعة القرآن الكريم - القاهرة (يعمل أوفلاين)',
    localUrl: '/audio/adhan-rifat.mp3',
    remoteUrl:
      'https://cdn.jsdelivr.net/gh/Kiwifu/adhan-mp3@main/Muhammad_Refaat_-_Cairo_(%D9%85%D8%AD%D9%85%D8%AF_%D8%B1%D9%81%D8%B9%D8%AA_-_%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9).mp3',
  },
  {
    id: 'abdulbasit',
    name: 'أذان الشيخ عبد الباسط عبد الصمد',
    narrator: 'تسجيل نادر ومؤثر من مصر (يعمل أوفلاين)',
    localUrl: '/audio/adhan-abdulbasit.mp3',
    remoteUrl:
      'https://cdn.jsdelivr.net/gh/Kiwifu/adhan-mp3@main/Abdulbasit_Abdusamad_1_-_Egypt_(%D8%B9%D8%A8%D8%AF_%D8%A7%D9%84%D8%A8%D8%A7%D8%B3%D8%B7_%D8%B9%D8%A8%D8%AF_%D8%A7%D9%84%D8%B5%D9%85%D8%AF_-_%D9%85%D8%B5%D8%B1).mp3',
  },
  {
    id: 'makkah',
    name: 'أذان الحرم المكي الشريف',
    narrator: 'الشيخ علي بن أحمد ملا - مكة المكرمة (يعمل أوفلاين)',
    localUrl: '/audio/adhan-makkah.mp3',
    remoteUrl:
      'https://cdn.jsdelivr.net/gh/Kiwifu/adhan-mp3@main/Ali_Ibn_Ahmad_Mala_1_-_Al_Haram_Al_Maki_(%D8%B9%D9%84%D9%8A_%D8%A8%D9%86_%D8%A3%D8%AD%D9%85%D8%AF_%D9%85%D9%84%D8%A7_-_%D8%A7%D9%84%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D9%85%D9%83%D9%8A).mp3',
  },
];

export interface AdhanReminderSettings {
  enabled: boolean;
  preReminderMinutes: 0 | 5 | 10 | 15;
  playSound: boolean;
  selectedAdhanId: string;
  enabledPrayers: Record<AdhanPrayerId, boolean>;
}

const SETTINGS_KEY = 'alnoor_adhan_reminder_settings';
const TRIGGERED_KEY = 'alnoor_adhan_last_triggered';
export const ADHAN_SETTINGS_EVENT = 'alnoor:adhan-settings-changed';

export const DEFAULT_ADHAN_SETTINGS: AdhanReminderSettings = {
  enabled: false,
  preReminderMinutes: 10,
  playSound: true,
  selectedAdhanId: 'rifat',
  enabledPrayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
};

export function resolveLocalAssetUrl(rootPath: string): string {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return rootPath.startsWith('/') ? `.${rootPath}` : rootPath;
  }
  return rootPath;
}

export function getAdhanTrackById(id: string): AdhanTrack {
  return ADHAN_TRACKS.find((t) => t.id === id) || ADHAN_TRACKS[0];
}

export function loadAdhanReminderSettings(): AdhanReminderSettings {
  if (typeof window === 'undefined') return DEFAULT_ADHAN_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_ADHAN_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AdhanReminderSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      preReminderMinutes:
        parsed.preReminderMinutes === 0 ||
        parsed.preReminderMinutes === 5 ||
        parsed.preReminderMinutes === 10 ||
        parsed.preReminderMinutes === 15
          ? parsed.preReminderMinutes
          : 10,
      playSound: parsed.playSound !== undefined ? Boolean(parsed.playSound) : true,
      selectedAdhanId: parsed.selectedAdhanId || 'rifat',
      enabledPrayers: {
        fajr: parsed.enabledPrayers?.fajr ?? true,
        dhuhr: parsed.enabledPrayers?.dhuhr ?? true,
        asr: parsed.enabledPrayers?.asr ?? true,
        maghrib: parsed.enabledPrayers?.maghrib ?? true,
        isha: parsed.enabledPrayers?.isha ?? true,
      },
    };
  } catch {
    return DEFAULT_ADHAN_SETTINGS;
  }
}

export function saveAdhanReminderSettings(settings: AdhanReminderSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent(ADHAN_SETTINGS_EVENT, { detail: settings }));
}

function getSavedCity(): CityLocation {
  try {
    const raw = localStorage.getItem('alnoor_city');
    if (raw) return JSON.parse(raw) as CityLocation;
  } catch {
    // ignore
  }
  return EGYPT_GOVERNORATES[0];
}

function getTriggeredMap(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(TRIGGERED_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

function markTriggered(key: string): void {
  const map = getTriggeredMap();
  const keys = Object.keys(map);
  // Keep only the latest 30 entries
  if (keys.length > 30) {
    keys.slice(0, keys.length - 30).forEach((k) => delete map[k]);
  }
  map[key] = true;
  try {
    localStorage.setItem(TRIGGERED_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

// =========================================================================
// Global Persistent Audio Player with Background MediaSession Support
// =========================================================================

export interface AdhanPlaybackState {
  isPlaying: boolean;
  isLoading: boolean;
  activeTrackId: string;
  error: string | null;
  banner: {
    visible: boolean;
    type: 'adhan' | 'reminder';
    title: string;
    body: string;
    prayerName: string;
  } | null;
}

type StateListener = (state: AdhanPlaybackState) => void;

let globalAudio: HTMLAudioElement | null = null;
const listeners = new Set<StateListener>();

let state: AdhanPlaybackState = {
  isPlaying: false,
  isLoading: false,
  activeTrackId: loadAdhanReminderSettings().selectedAdhanId,
  error: null,
  banner: null,
};

function emit() {
  const snapshot = { ...state, banner: state.banner ? { ...state.banner } : null };
  listeners.forEach((cb) => cb(snapshot));
}

export function subscribeAdhanState(cb: StateListener): () => void {
  listeners.add(cb);
  cb({ ...state, banner: state.banner ? { ...state.banner } : null });
  return () => {
    listeners.delete(cb);
  };
}

function ensureGlobalAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (globalAudio) return globalAudio;

  const audio = new Audio();
  audio.preload = 'auto';

  audio.addEventListener('play', () => {
    state = { ...state, isPlaying: true, isLoading: false, error: null };
    updateMediaSessionState('playing');
    emit();
  });

  audio.addEventListener('pause', () => {
    state = { ...state, isPlaying: false, isLoading: false };
    updateMediaSessionState('paused');
    emit();
  });

  audio.addEventListener('ended', () => {
    state = { ...state, isPlaying: false, isLoading: false };
    updateMediaSessionState('none');
    emit();
  });

  globalAudio = audio;
  return audio;
}

function updateMediaSessionMetadata(title: string, artist: string) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    const iconSrc = resolveLocalAssetUrl('/pwa-192x192.png');
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist,
      album: 'مصحف النور',
      artwork: [
        { src: iconSrc, sizes: '192x192', type: 'image/png' },
      ],
    });
    navigator.mediaSession.setActionHandler('play', () => {
      globalAudio?.play().catch(() => undefined);
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      globalAudio?.pause();
    });
    navigator.mediaSession.setActionHandler('stop', () => {
      stopAdhanAudio();
    });
  } catch {
    // ignore unsupported mediaSession actions
  }
}

function updateMediaSessionState(playbackState: MediaSessionPlaybackState) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.playbackState = playbackState;
  } catch {
    // ignore
  }
}

/**
 * Unlock HTMLAudioElement during a user interaction so scheduled background
 * Adhan audio playback is permitted by mobile browsers and WebView.
 */
export function unlockAdhanAudio(): void {
  const audio = ensureGlobalAudio();
  if (!audio) return;
  try {
    if (!audio.paused) return;
    const prevVol = audio.volume;
    audio.volume = 0;
    const track = getAdhanTrackById(loadAdhanReminderSettings().selectedAdhanId);
    if (!audio.src) {
      audio.src = resolveLocalAssetUrl(track.localUrl);
    }
    const p = audio.play();
    if (p) {
      p.then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = prevVol;
      }).catch(() => {
        audio.volume = prevVol;
      });
    } else {
      audio.volume = prevVol;
    }
  } catch {
    // ignore
  }
}

/**
 * Play Adhan audio with local-first offline MP3 strategy and automatic CDN fallback.
 */
export async function playAdhanAudio(
  trackId: string,
  metaTitle?: string
): Promise<boolean> {
  const audio = ensureGlobalAudio();
  if (!audio) return false;

  const track = getAdhanTrackById(trackId);
  const candidates = [resolveLocalAssetUrl(track.localUrl), track.remoteUrl];

  state = { ...state, isLoading: true, activeTrackId: track.id, error: null };
  emit();

  for (const url of candidates) {
    try {
      audio.pause();
      audio.src = url;
      audio.currentTime = 0;
      audio.load();
      await audio.play();
      updateMediaSessionMetadata(metaTitle || track.name, track.narrator);
      state = { ...state, isPlaying: true, isLoading: false, activeTrackId: track.id, error: null };
      emit();
      return true;
    } catch (err) {
      console.warn(`Adhan source failed (${url}):`, err);
    }
  }

  state = {
    ...state,
    isPlaying: false,
    isLoading: false,
    error: 'تعذّر تشغيل صوت الأذان. تأكد من رفع مستوى الصوت وإعطاء إذن التشغيل ثم حاول مجدداً.',
  };
  emit();
  return false;
}

export function stopAdhanAudio(): void {
  if (globalAudio) {
    try {
      globalAudio.pause();
      globalAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  state = { ...state, isPlaying: false, isLoading: false };
  updateMediaSessionState('none');
  emit();
}

export function dismissAdhanBanner(): void {
  state = { ...state, banner: null };
  emit();
}

// =========================================================================
// Mobile Notifications (Service Worker first for background delivery)
// =========================================================================

export async function requestAdhanNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function sendMobileNotification(
  title: string,
  body: string,
  tag: string,
  requireInteraction = false
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const iconUrl = resolveLocalAssetUrl('/pwa-192x192.png');
  const options: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body,
    icon: iconUrl,
    badge: iconUrl,
    tag,
    renotify: true,
    requireInteraction,
    dir: 'rtl',
    lang: 'ar',
    vibrate: requireInteraction ? [300, 150, 300, 150, 600] : [180, 100, 180],
  };

  try {
    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    }
  } catch {
    // fallback below
  }

  try {
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

/**
 * Play a gentle chime for pre-Adhan reminders using Web Audio API (no external file needed).
 */
function playSoftReminderChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.25); // E5
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
    setTimeout(() => ctx.close().catch(() => undefined), 1200);
  } catch {
    // ignore
  }
}

// =========================================================================
// Background Prayer Checker & Test Trigger
// =========================================================================

function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function checkAndTriggerAdhan(now: Date = new Date()): Promise<void> {
  const settings = loadAdhanReminderSettings();
  if (!settings.enabled) return;

  const city = getSavedCity();
  const prayers = calculatePrayerTimes(now, city.latitude, city.longitude, city.timezone);
  const nowMs = now.getTime();
  const dateKey = formatDateKey(now);
  const triggered = getTriggeredMap();

  for (const p of prayers) {
    if (p.id === 'sunrise') continue;
    const prayerId = p.id as AdhanPrayerId;
    if (!settings.enabledPrayers[prayerId]) continue;

    // 1. Pre-Adhan reminder
    if (settings.preReminderMinutes > 0) {
      const remMs = p.timestamp - settings.preReminderMinutes * 60_000;
      const remKey = `${dateKey}:${prayerId}:pre${settings.preReminderMinutes}`;
      if (!triggered[remKey] && nowMs >= remMs && nowMs < remMs + 120_000 && nowMs < p.timestamp) {
        markTriggered(remKey);
        const title = `تذكير قبل أذان ${p.name}`;
        const body = `اقترب موعد صلاة ${p.name} بعد ${settings.preReminderMinutes} دقائق (${p.timeStr} - ${city.name}).`;
        state = {
          ...state,
          banner: {
            visible: true,
            type: 'reminder',
            title,
            body,
            prayerName: p.name,
          },
        };
        emit();
        playSoftReminderChime();
        await sendMobileNotification(title, body, `alnoor-pre-${prayerId}`, false);
      }
    }

    // 2. Exact Adhan time
    const adhanKey = `${dateKey}:${prayerId}:adhan`;
    if (!triggered[adhanKey] && nowMs >= p.timestamp && nowMs < p.timestamp + 120_000) {
      markTriggered(adhanKey);
      const track = getAdhanTrackById(settings.selectedAdhanId);
      const title = `حان الآن موعد أذان ${p.name}`;
      const body = `${p.timeStr} بتوقيت ${city.name} · ${track.name}`;

      state = {
        ...state,
        banner: {
          visible: true,
          type: 'adhan',
          title,
          body,
          prayerName: p.name,
        },
      };
      emit();

      await sendMobileNotification(title, body, `alnoor-adhan-${prayerId}`, true);
      if (settings.playSound) {
        await playAdhanAudio(settings.selectedAdhanId, `أذان صلاة ${p.name}`);
      }
    }
  }
}

export async function triggerTestAdhanAlert(selectedTrackId: string): Promise<{ notified: boolean; played: boolean }> {
  const city = getSavedCity();
  const track = getAdhanTrackById(selectedTrackId);
  const title = 'تجربة إشعار وأذان مصحف النور';
  const body = `هكذا سيصلك التنبيه عند دخول وقت الصلاة (${city.name}) · ${track.name}`;

  state = {
    ...state,
    banner: {
      visible: true,
      type: 'adhan',
      title,
      body,
      prayerName: 'تجربة',
    },
  };
  emit();

  const notified = await sendMobileNotification(title, body, 'alnoor-adhan-test', true);
  const played = await playAdhanAudio(selectedTrackId, title);
  return { notified, played };
}

export function startAdhanScheduler(): () => void {
  if (typeof window === 'undefined') return () => {};

  checkAndTriggerAdhan();
  const interval = window.setInterval(() => {
    checkAndTriggerAdhan();
  }, 10_000);

  const onVisible = () => {
    checkAndTriggerAdhan();
  };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onVisible);

  return () => {
    window.clearInterval(interval);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', onVisible);
  };
}
