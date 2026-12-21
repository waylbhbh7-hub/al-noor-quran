import { Ayah, OFFLINE_PAGES } from '../data/quranAyahs';
import { getSurahAudioUrl } from '../data/reciters';
import { SURAHS } from '../data/surahs';

const DB_NAME = 'AlNoorQuranDB_v2';
const DB_VERSION = 1;
const PAGES_STORE = 'quran_pages';
const AUDIO_META_STORE = 'audio_downloads';

// In-memory cache for instant synchronous retrieval
let inMemoryPages: Record<number, Ayah[]> | null = null;
let isInitializingDB = false;
let initPromise: Promise<boolean> | null = null;

// Open IndexedDB
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported in this browser'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(PAGES_STORE)) {
        db.createObjectStore(PAGES_STORE, { keyPath: 'page' });
      }
      if (!db.objectStoreNames.contains(AUDIO_META_STORE)) {
        db.createObjectStore(AUDIO_META_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Initialize offline Quran database:
 * Pre-populates all 604 pages from the local /data/quran_pages.json bundle into IndexedDB and memory
 */
export async function initOfflineQuran(): Promise<boolean> {
  if (inMemoryPages && Object.keys(inMemoryPages).length >= 600) {
    return true;
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      // 1. First, check if IndexedDB already has pages populated
      const db = await openDB().catch(() => null);
      if (db) {
        const hasData = await new Promise<boolean>((resolve) => {
          try {
            const tx = db.transaction(PAGES_STORE, 'readonly');
            const store = tx.objectStore(PAGES_STORE);
            const countReq = store.count();
            countReq.onsuccess = () => resolve(countReq.result >= 600);
            countReq.onerror = () => resolve(false);
          } catch {
            resolve(false);
          }
        });

        if (hasData) {
          // Load all pages into memory cache from IndexedDB
          const allPages = await new Promise<Record<number, Ayah[]>>((resolve) => {
            const tx = db.transaction(PAGES_STORE, 'readonly');
            const store = tx.objectStore(PAGES_STORE);
            const req = store.getAll();
            req.onsuccess = () => {
              const resMap: Record<number, Ayah[]> = {};
              for (const item of (req.result || [])) {
                resMap[item.page] = item.ayahs;
              }
              resolve(resMap);
            };
            req.onerror = () => resolve({});
          });

          if (Object.keys(allPages).length >= 600) {
            inMemoryPages = allPages;
            return true;
          }
        }
      }

      // 2. Load from bundled local JSON file (/data/quran_pages.json)
      const res = await fetch('/data/quran_pages.json');
      if (res.ok) {
        const data: Record<string, Ayah[]> = await res.json();
        const formatted: Record<number, Ayah[]> = {};

        for (const [pageStr, ayahs] of Object.entries(data)) {
          formatted[parseInt(pageStr, 10)] = ayahs;
        }

        inMemoryPages = formatted;

        // Persist into IndexedDB in background
        if (db) {
          try {
            const tx = db.transaction(PAGES_STORE, 'readwrite');
            const store = tx.objectStore(PAGES_STORE);
            for (const [page, ayahs] of Object.entries(formatted)) {
              store.put({ page: parseInt(page, 10), ayahs });
            }
          } catch (e) {
            console.warn('Could not store full pages in IndexedDB:', e);
          }
        }

        return true;
      }
    } catch (err) {
      console.warn('Failed to initialize offline Quran bundle:', err);
    }
    return false;
  })();

  return initPromise;
}

/**
 * Fetch ayahs for a given page completely offline:
 * Checks memory cache -> IndexedDB -> Local Storage -> Fallback
 */
export async function getPageAyahsCompletelyOffline(pageNumber: number): Promise<Ayah[]> {
  // 1. In-memory check (0 ms)
  if (inMemoryPages && inMemoryPages[pageNumber] && inMemoryPages[pageNumber].length > 0) {
    return inMemoryPages[pageNumber];
  }

  // 2. Try IndexedDB
  try {
    const db = await openDB();
    const item = await new Promise<{ page: number; ayahs: Ayah[] } | null>((resolve) => {
      const tx = db.transaction(PAGES_STORE, 'readonly');
      const store = tx.objectStore(PAGES_STORE);
      const req = store.get(pageNumber);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });

    if (item && item.ayahs && item.ayahs.length > 0) {
      if (!inMemoryPages) inMemoryPages = {};
      inMemoryPages[pageNumber] = item.ayahs;
      return item.ayahs;
    }
  } catch {
    // continue
  }

  // 3. LocalStorage check
  const cacheKey = `alnoor_page_ayahs_${pageNumber}`;
  const localCached = localStorage.getItem(cacheKey);
  if (localCached) {
    try {
      const parsed = JSON.parse(localCached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (!inMemoryPages) inMemoryPages = {};
        inMemoryPages[pageNumber] = parsed;
        return parsed;
      }
    } catch {
      // ignore
    }
  }

  // 4. Trigger bundle loading if not already in memory
  if (!inMemoryPages) {
    await initOfflineQuran();
    if (inMemoryPages && inMemoryPages[pageNumber]) {
      return inMemoryPages[pageNumber];
    }
  }

  // 5. Fallback to hardcoded starter pages
  if (OFFLINE_PAGES[pageNumber]) {
    const off = OFFLINE_PAGES[pageNumber];
    return off.ayahs.map((a, idx) => ({
      number: idx + 1,
      numberInSurah: a.numberInSurah,
      text: a.text,
      surahNumber: off.surahNumber,
      surahName: off.surahName,
      juz: off.juz,
      page: pageNumber,
    }));
  }

  // 6. Last resort: online API (only if connected)
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani`);
    if (res.ok) {
      const data = await res.json();
      if (data.code === 200 && data.data && data.data.ayahs) {
        const result: Ayah[] = data.data.ayahs.map((a: {
          number: number;
          text: string;
          numberInSurah: number;
          juz: number;
          page: number;
          surah: { number: number; name: string };
        }) => ({
          number: a.number,
          numberInSurah: a.numberInSurah,
          text: a.text,
          surahNumber: a.surah.number,
          surahName: a.surah.name.replace('سُورَةُ ', ''),
          juz: a.juz,
          page: pageNumber,
        }));

        localStorage.setItem(cacheKey, JSON.stringify(result));
        if (!inMemoryPages) inMemoryPages = {};
        inMemoryPages[pageNumber] = result;
        return result;
      }
    }
  } catch (err) {
    console.warn(`Offline fallback for page ${pageNumber}:`, err);
  }

  return [];
}

/**
 * Check if a Surah audio is cached in CacheStorage
 */
export async function isSurahAudioCached(serverUrl: string, surahNumber: number): Promise<boolean> {
  if (!('caches' in window)) return false;
  try {
    const audioUrl = getSurahAudioUrl(serverUrl, surahNumber);
    const cache = await caches.open('alnoor-audio-v1');
    const match = await cache.match(audioUrl);
    return !!match;
  } catch {
    return false;
  }
}

/**
 * Retrieve a playable Blob ObjectURL for a cached surah audio (works offline even without SW interception)
 */
export async function getCachedAudioObjectUrl(
  serverUrl: string,
  surahNumber: number
): Promise<string | null> {
  if (!('caches' in window)) return null;
  try {
    const audioUrl = getSurahAudioUrl(serverUrl, surahNumber);
    const cache = await caches.open('alnoor-audio-v1');
    const match = await cache.match(audioUrl);
    if (!match) return null;
    const blob = await match.blob();
    if (!blob || blob.size < 1024) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

async function fetchValidAudioResponse(url: string): Promise<Response> {
  const response = await fetch(url, {
    method: 'GET',
    mode: 'cors',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  if (response.type === 'opaque') {
    throw new Error('Opaque response cannot be read');
  }
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    throw new Error('Unexpected HTML response instead of audio');
  }
  return response;
}

/**
 * Download Surah Audio into CacheStorage for 100% offline listening.
 * Streams bytes with live progress, falls back to /api/proxy/audio if direct fetch fails,
 * and stores a clean non-redirected audio/mpeg Response.
 */
export async function downloadSurahAudio(
  serverUrl: string,
  surahNumber: number,
  onProgress?: (progress: number) => void,
  onError?: (message: string) => void
): Promise<boolean> {
  if (!('caches' in window)) {
    onError?.('المتصفح الحالي لا يدعم التخزين المحلي للصوتيات.');
    return false;
  }
  const audioUrl = getSurahAudioUrl(serverUrl, surahNumber);
  const proxyUrl = `/api/proxy/audio?url=${encodeURIComponent(audioUrl)}`;

  try {
    onProgress?.(2);

    let response: Response;
    try {
      response = await fetchValidAudioResponse(audioUrl);
    } catch (directErr) {
      console.warn(`Direct audio fetch failed for surah ${surahNumber}, trying server proxy:`, directErr);
      response = await fetchValidAudioResponse(proxyUrl);
    }

    const totalBytesHeader = response.headers.get('content-length');
    const totalBytes = totalBytesHeader ? parseInt(totalBytesHeader, 10) : 0;

    let audioBlob: Blob;
    if (response.body && typeof response.body.getReader === 'function') {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let receivedBytes = 0;
      let lastReported = 2;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(new Uint8Array(value));
          receivedBytes += value.byteLength;

          let pct: number;
          if (totalBytes > 0) {
            pct = Math.min(98, Math.max(5, Math.round((receivedBytes / totalBytes) * 95) + 3));
          } else {
            pct = Math.min(95, lastReported + 3);
          }
          if (pct !== lastReported) {
            lastReported = pct;
            onProgress?.(pct);
          }
        }
      }

      audioBlob = new Blob(chunks, { type: 'audio/mpeg' });
    } else {
      audioBlob = await response.blob();
      onProgress?.(92);
    }

    if (!audioBlob || audioBlob.size < 1024) {
      throw new Error('Downloaded audio file is empty or incomplete');
    }

    const cleanResponse = new Response(audioBlob, {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audioBlob.size),
      },
    });

    const cache = await caches.open('alnoor-audio-v1');
    await cache.put(audioUrl, cleanResponse);
    onProgress?.(100);

    // Save download metadata (non-fatal if IndexedDB is blocked)
    const db = await openDB().catch(() => null);
    if (db) {
      try {
        const tx = db.transaction(AUDIO_META_STORE, 'readwrite');
        const store = tx.objectStore(AUDIO_META_STORE);
        store.put({
          id: `${surahNumber}_${serverUrl}`,
          surahNumber,
          serverUrl,
          sizeBytes: audioBlob.size,
          downloadedAt: Date.now(),
        });
      } catch {
        // ignore metadata write errors
      }
    }

    // Trigger custom event so all UI components update download icons
    window.dispatchEvent(new CustomEvent('alnoor:audio-downloaded', {
      detail: { surahNumber, serverUrl }
    }));

    return true;
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Unknown error';
    console.error(`Failed to download audio for surah ${surahNumber}:`, err);
    onError?.(detail);
    return false;
  }
}

function sanitizeFileSegment(text: string): string {
  return text
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .trim()
    .replace(/\s+/g, '_');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Delay revocation so mobile browsers finish initiating the file save
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 5000);
}

/**
 * Save a Surah MP3 directly to the user's phone / device Downloads folder.
 * Uses the offline CacheStorage copy immediately when available (zero data used),
 * otherwise streams from the CDN with /api/proxy/audio fallback.
 */
export async function downloadSurahToDevice(
  serverUrl: string,
  surahNumber: number,
  surahName: string,
  reciterName: string,
  onProgress?: (progress: number) => void,
  onError?: (message: string) => void
): Promise<boolean> {
  const audioUrl = getSurahAudioUrl(serverUrl, surahNumber);
  const proxyUrl = `/api/proxy/audio?url=${encodeURIComponent(audioUrl)}`;
  const padded = surahNumber.toString().padStart(3, '0');
  const safeSurah = sanitizeFileSegment(surahName) || `surah_${padded}`;
  const safeReciter = sanitizeFileSegment(reciterName) || 'quran';
  const filename = `${padded}-سورة_${safeSurah}-${safeReciter}.mp3`;

  try {
    onProgress?.(2);

    // 1. Instant save from CacheStorage if the user already saved this surah offline
    if ('caches' in window) {
      try {
        const cache = await caches.open('alnoor-audio-v1');
        const cached = await cache.match(audioUrl);
        if (cached) {
          const cachedBlob = await cached.blob();
          if (cachedBlob && cachedBlob.size >= 1024) {
            triggerBlobDownload(new Blob([cachedBlob], { type: 'audio/mpeg' }), filename);
            onProgress?.(100);
            return true;
          }
        }
      } catch {
        // Fall through to network fetch
      }
    }

    // 2. Fetch directly from CDN, falling back to the allow-listed server proxy
    let response: Response;
    try {
      response = await fetchValidAudioResponse(audioUrl);
    } catch (directErr) {
      console.warn(`Direct device download failed for surah ${surahNumber}, trying server proxy:`, directErr);
      response = await fetchValidAudioResponse(proxyUrl);
    }

    const totalBytesHeader = response.headers.get('content-length');
    const totalBytes = totalBytesHeader ? parseInt(totalBytesHeader, 10) : 0;

    let audioBlob: Blob;
    if (response.body && typeof response.body.getReader === 'function') {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let receivedBytes = 0;
      let lastReported = 2;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(new Uint8Array(value));
          receivedBytes += value.byteLength;

          let pct: number;
          if (totalBytes > 0) {
            pct = Math.min(98, Math.max(5, Math.round((receivedBytes / totalBytes) * 95) + 3));
          } else {
            pct = Math.min(95, lastReported + 3);
          }
          if (pct !== lastReported) {
            lastReported = pct;
            onProgress?.(pct);
          }
        }
      }

      audioBlob = new Blob(chunks, { type: 'audio/mpeg' });
    } else {
      audioBlob = await response.blob();
      onProgress?.(94);
    }

    if (!audioBlob || audioBlob.size < 1024) {
      throw new Error('Downloaded audio file is empty or incomplete');
    }

    triggerBlobDownload(audioBlob, filename);
    onProgress?.(100);
    return true;
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Unknown error';
    console.error(`Failed to save surah ${surahNumber} to device:`, err);
    onError?.(detail);
    return false;
  }
}

/**
 * Delete a downloaded Surah audio from CacheStorage
 */
export async function deleteSurahAudio(serverUrl: string, surahNumber: number): Promise<boolean> {
  if (!('caches' in window)) return false;
  const audioUrl = getSurahAudioUrl(serverUrl, surahNumber);
  try {
    const cache = await caches.open('alnoor-audio-v1');
    const deleted = await cache.delete(audioUrl);

    const db = await openDB().catch(() => null);
    if (db) {
      const tx = db.transaction(AUDIO_META_STORE, 'readwrite');
      const store = tx.objectStore(AUDIO_META_STORE);
      store.delete(`${surahNumber}_${serverUrl}`);
    }

    window.dispatchEvent(new CustomEvent('alnoor:audio-deleted', {
      detail: { surahNumber, serverUrl }
    }));

    return deleted;
  } catch {
    return false;
  }
}

/**
 * Get offline storage estimates and downloaded Surahs list
 */
export async function getOfflineStorageDetails(serverUrl: string): Promise<{
  downloadedSurahs: number[];
  storageUsageMb: string;
  storageQuotaMb: string;
}> {
  const downloaded: number[] = [];

  if ('caches' in window) {
    try {
      const cache = await caches.open('alnoor-audio-v1');
      for (const surah of SURAHS) {
        const url = getSurahAudioUrl(serverUrl, surah.number);
        const match = await cache.match(url);
        if (match) {
          downloaded.push(surah.number);
        }
      }
    } catch (e) {
      console.warn('Error reading audio cache:', e);
    }
  }

  let usageMb = '0';
  let quotaMb = '0';

  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate();
      usageMb = ((estimate.usage || 0) / (1024 * 1024)).toFixed(1);
      quotaMb = ((estimate.quota || 0) / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
    } catch {
      // ignore
    }
  }

  return {
    downloadedSurahs: downloaded,
    storageUsageMb: usageMb,
    storageQuotaMb: quotaMb,
  };
}
