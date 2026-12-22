export const APK_VERSION = '2.6.0';
export const APK_FILENAME = `AlNoor-Quran-v${APK_VERSION}.apk`;
export const APK_STATIC_PATH = '/AlNoor-Quran.apk';

/**
 * Triggers an immediate browser download of the latest signed Android APK.
 * Uses the static /AlNoor-Quran.apk file directly so downloads work on both
 * Node/Express servers AND static hosts like Vercel (where /api/download/apk does not run).
 */
export function triggerApkDownload(): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = `${APK_STATIC_PATH}?v=${APK_VERSION}&t=${Date.now()}`;
  link.download = APK_FILENAME;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
