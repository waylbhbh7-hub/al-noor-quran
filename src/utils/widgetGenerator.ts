import { CityLocation, DailyReflection, KhatmahPlan, PrayerTime } from '../types';

export interface HijriDateInfo {
  day: number;
  monthName: string;
  monthIndex: number;
  year: number;
  formatted: string;
}

export type WidgetType = 'prayer' | 'ayah' | 'azkar' | 'khatmah';
export type WallpaperTheme = 'midnight' | 'emerald' | 'parchment' | 'obsidian';
export type WidgetImageFormat = 'wallpaper' | 'card';

export interface WidgetMeta {
  id: WidgetType;
  title: string;
  shortName: string;
  manifestName: string;
  desc: string;
  color: string;
}

export const WIDGET_META: Record<WidgetType, WidgetMeta> = {
  prayer: {
    id: 'prayer',
    title: 'ودجيت مواقيت الصلاة وساعة مصر',
    shortName: 'مواقيت الصلاة',
    manifestName: 'مصحف النور · ودجيت مواقيت الصلاة',
    desc: 'يعرض الصلاة القادمة والعد التنازلي والمواقيت أوفلاين',
    color: '#C59B27',
  },
  ayah: {
    id: 'ayah',
    title: 'ودجيت آية اليوم والتدبر',
    shortName: 'آية اليوم',
    manifestName: 'مصحف النور · ودجيت آية اليوم',
    desc: 'آية كريمة وتدبر يومي يتجدد تلقائياً بدون إنترنت',
    color: '#059669',
  },
  azkar: {
    id: 'azkar',
    title: 'ودجيت أذكار الصباح والمساء',
    shortName: 'الأذكار اليومية',
    manifestName: 'مصحف النور · ودجيت الأذكار',
    desc: 'تذكير ذكي يتكيف مع وقت الصباح والمساء مع الورد',
    color: '#7C3AED',
  },
  khatmah: {
    id: 'khatmah',
    title: 'ودجيت الختمة وسلسلة الأيام',
    shortName: 'ورد الختمة',
    manifestName: 'مصحف النور · ودجيت الختمة',
    desc: 'متابعة الورد القرآني ونسبة الختمة والأيام المتتالية',
    color: '#D97706',
  },
};

export const WIDGET_LIST: WidgetMeta[] = [
  WIDGET_META.prayer,
  WIDGET_META.ayah,
  WIDGET_META.azkar,
  WIDGET_META.khatmah,
];

export interface RenderWidgetImageOptions {
  widgetType: WidgetType;
  theme: WallpaperTheme;
  format: WidgetImageFormat;
  currentTime: Date;
  hijri: HijriDateInfo;
  city: CityLocation;
  prayers: PrayerTime[];
  nextPrayer?: PrayerTime;
  reflection: DailyReflection;
  isMorning: boolean;
  currentStreak: number;
  khatmah: KhatmahPlan;
}

/**
 * Safe rounded rectangle drawing compatible with older Android WebViews
 * where CanvasRenderingContext2D.roundRect may not exist.
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Word-wrap Arabic or mixed text cleanly to fit within maxWidth on canvas.
 */
function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 6
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        // Put remaining words on the last line and trim with ellipsis if too wide
        let rest = words.slice(i).join(' ');
        while (ctx.measureText(rest).width > maxWidth && rest.length > 4) {
          rest = rest.slice(0, -1).trimEnd();
        }
        if (rest !== words.slice(i).join(' ')) {
          rest = `${rest}…`;
        }
        lines.push(rest);
        return lines;
      }
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Render a crisp, properly word-wrapped lock screen wallpaper (1080x2400)
 * or standalone widget card (1080x1080) as a PNG Blob.
 */
export async function renderWidgetImageBlob(
  opts: RenderWidgetImageOptions
): Promise<Blob | null> {
  // Wait for custom Arabic fonts if supported so canvas glyphs & widths are accurate
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1800)),
      ]);
    } catch {
      // Ignore font load errors and render with fallback fonts
    }
  }

  const isWallpaper = opts.format === 'wallpaper';
  const width = 1080;
  const height = isWallpaper ? 2400 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  if (opts.theme === 'midnight') {
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.5, '#1E293B');
    grad.addColorStop(1, '#020617');
  } else if (opts.theme === 'emerald') {
    grad.addColorStop(0, '#064E3B');
    grad.addColorStop(0.5, '#042F2E');
    grad.addColorStop(1, '#022C22');
  } else if (opts.theme === 'obsidian') {
    grad.addColorStop(0, '#18181B');
    grad.addColorStop(0.5, '#09090B');
    grad.addColorStop(1, '#000000');
  } else {
    grad.addColorStop(0, '#FAF6EE');
    grad.addColorStop(0.5, '#EFE3C9');
    grad.addColorStop(1, '#DEC79E');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const isLight = opts.theme === 'parchment';
  const primaryText = isLight ? '#24201D' : '#FFFFFF';
  const secondaryText = isLight ? '#5A4F40' : '#CBD5E1';
  const mutedText = isLight ? '#8C7A65' : '#94A3B8';
  const accentColor = isLight ? '#8C6819' : '#F59E0B';
  const cardBg = isLight ? 'rgba(255, 255, 255, 0.82)' : 'rgba(15, 23, 42, 0.48)';
  const cardBorder = isLight ? '#D5C7AA' : 'rgba(255, 255, 255, 0.16)';

  // Subtle decorative glow circle
  const glow = ctx.createRadialGradient(width * 0.5, isWallpaper ? 1200 : 540, 40, width * 0.5, isWallpaper ? 1200 : 540, 560);
  glow.addColorStop(0, isLight ? 'rgba(197,155,39,0.16)' : 'rgba(245,158,11,0.14)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Header clock & date for wallpaper format
  if (isWallpaper) {
    const timeStr = opts.currentTime.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
    ctx.font = 'bold 148px "Amiri", "Tajawal", sans-serif';
    ctx.fillStyle = primaryText;
    ctx.fillText(timeStr, width / 2, 470);

    ctx.font = 'bold 40px "Amiri", "Tajawal", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText(`${opts.hijri.formatted} · ${opts.city.name}`, width / 2, 585);
  }

  // Card box bounds
  const cardX = 80;
  const cardW = width - 160; // 920px
  const cardH = isWallpaper ? 880 : 840;
  const cardY = isWallpaper ? 820 : 120;
  const innerMaxW = cardW - 100; // 820px

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = cardBorder;
  ctx.stroke();

  if (opts.widgetType === 'prayer') {
    ctx.font = 'bold 40px "Amiri", "Tajawal", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText(`مواقيت الصلاة · ${opts.city.name}`, width / 2, cardY + 95);

    ctx.font = 'bold 64px "Amiri", "Tajawal", serif';
    ctx.fillStyle = primaryText;
    ctx.fillText(`الصلاة القادمة: ${opts.nextPrayer?.name || ''}`, width / 2, cardY + 235);

    // Time pill badge
    const pillW = 460;
    const pillH = 88;
    drawRoundedRect(ctx, width / 2 - pillW / 2, cardY + 305, pillW, pillH, 44);
    ctx.fillStyle = isLight ? 'rgba(140, 104, 25, 0.14)' : 'rgba(245, 158, 11, 0.2)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isLight ? 'rgba(140, 104, 25, 0.35)' : 'rgba(245, 158, 11, 0.45)';
    ctx.stroke();

    ctx.font = 'bold 44px "Tajawal", monospace';
    ctx.fillStyle = accentColor;
    ctx.fillText(opts.nextPrayer?.timeStr || '--:--', width / 2, cardY + 350);

    // 5 Prayers grid
    const displayPrayers = opts.prayers.filter((p) => p.id !== 'sunrise');
    const colW = (cardW - 80) / Math.max(displayPrayers.length, 1);
    const gridY = cardY + 510;
    displayPrayers.forEach((p, idx) => {
      const cx = cardX + 40 + colW * idx + colW / 2;
      const isNext = p.id === opts.nextPrayer?.id;
      const boxW = colW - 14;
      drawRoundedRect(ctx, cx - boxW / 2, gridY - 58, boxW, 138, 22);
      ctx.fillStyle = isNext
        ? isLight
          ? 'rgba(140, 104, 25, 0.18)'
          : 'rgba(245, 158, 11, 0.26)'
        : isLight
          ? 'rgba(0, 0, 0, 0.04)'
          : 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      if (isNext) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = accentColor;
        ctx.stroke();
      }
      ctx.font = isNext ? 'bold 34px "Amiri", serif' : '30px "Amiri", serif';
      ctx.fillStyle = isNext ? accentColor : secondaryText;
      ctx.fillText(p.name, cx, gridY - 12);

      ctx.font = isNext ? 'bold 30px "Tajawal", monospace' : '26px "Tajawal", monospace';
      ctx.fillStyle = isNext ? primaryText : mutedText;
      ctx.fillText(p.timeStr.split(' ')[0], cx, gridY + 38);
    });

    ctx.font = '32px "Amiri Quran", "Amiri", serif';
    ctx.fillStyle = mutedText;
    ctx.fillText('﴿ إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا ﴾', width / 2, cardY + cardH - 105);
  } else if (opts.widgetType === 'ayah') {
    ctx.font = 'bold 40px "Amiri", "Tajawal", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText(`آية اليوم وتدبرها · ${opts.reflection.theme}`, width / 2, cardY + 95);

    ctx.font = 'bold 48px "Amiri Quran", "Amiri", serif';
    ctx.fillStyle = primaryText;
    const ayahLines = wrapTextLines(ctx, `« ${opts.reflection.ayahText} »`, innerMaxW, 5);
    let y = cardY + 230;
    for (const line of ayahLines) {
      ctx.fillText(line, width / 2, y);
      y += 76;
    }

    y += 30;
    ctx.font = 'bold 36px "Amiri", "Tajawal", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText(
      `سورة ${opts.reflection.surahName} · آية ${opts.reflection.ayahNumber}`,
      width / 2,
      y
    );

    y += 72;
    ctx.font = '32px "Tajawal", "Amiri", sans-serif';
    ctx.fillStyle = secondaryText;
    const refLines = wrapTextLines(ctx, opts.reflection.reflection, innerMaxW, 3);
    for (const line of refLines) {
      ctx.fillText(line, width / 2, y);
      y += 54;
    }
  } else if (opts.widgetType === 'azkar') {
    ctx.font = 'bold 42px "Amiri", "Tajawal", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText(
      opts.isMorning ? 'أذكار الصباح المباركة' : 'أذكار المساء المباركة',
      width / 2,
      cardY + 100
    );

    const dhikrText = opts.isMorning
      ? '« أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ »'
      : '« أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ »';

    ctx.font = 'bold 44px "Amiri Quran", "Amiri", serif';
    ctx.fillStyle = primaryText;
    const lines = wrapTextLines(ctx, dhikrText, innerMaxW, 6);
    let y = cardY + 275;
    for (const line of lines) {
      ctx.fillText(line, width / 2, y);
      y += 74;
    }

    ctx.font = 'bold 34px "Amiri Quran", "Amiri", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText('﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾', width / 2, cardY + cardH - 110);
  } else {
    const pct = Math.min(100, Math.round((opts.khatmah.currentPage / 604) * 100));
    ctx.font = 'bold 42px "Amiri", "Tajawal", serif';
    ctx.fillStyle = accentColor;
    ctx.fillText('خطة الختمة وسلسلة الأيام', width / 2, cardY + 100);

    ctx.font = 'bold 88px "Tajawal", sans-serif';
    ctx.fillStyle = primaryText;
    ctx.fillText(`${opts.currentStreak} يوماً مستمراً`, width / 2, cardY + 265);

    ctx.font = 'bold 40px "Amiri", "Tajawal", serif';
    ctx.fillStyle = secondaryText;
    ctx.fillText(
      `صفحة ${opts.khatmah.currentPage} من 604 (${pct}%)`,
      width / 2,
      cardY + 390
    );

    // Progress bar
    const barX = cardX + 90;
    const barY = cardY + 465;
    const barW = cardW - 180;
    const barH = 38;
    drawRoundedRect(ctx, barX, barY, barW, barH, 19);
    ctx.fillStyle = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
    ctx.fill();

    const fillW = Math.max(barH, (barW * pct) / 100);
    drawRoundedRect(ctx, barX + (barW - fillW), barY, fillW, barH, 19);
    ctx.fillStyle = accentColor;
    ctx.fill();

    ctx.font = '34px "Tajawal", sans-serif';
    ctx.fillStyle = secondaryText;
    ctx.fillText(
      `وردك اليومي: ${opts.khatmah.targetPagesPerDay} صفحة · ختمات مكتملة: ${opts.khatmah.completedKhatmahs || 0}`,
      width / 2,
      cardY + 590
    );

    ctx.font = '32px "Amiri Quran", "Amiri", serif';
    ctx.fillStyle = mutedText;
    ctx.fillText('« خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ »', width / 2, cardY + cardH - 110);
  }

  // Footer branding
  ctx.font = '30px "Tajawal", sans-serif';
  ctx.fillStyle = mutedText;
  ctx.fillText(
    'مصحف النور · يعمل بدون إنترنت',
    width / 2,
    isWallpaper ? 2230 : 1015
  );

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

/**
 * Safely trigger a file download across Android Chrome, older Android WebViews,
 * and iOS Safari by keeping the anchor mounted and deferring URL revocation.
 */
export function downloadBlobSafely(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
    URL.revokeObjectURL(url);
  }, 15000);
}

/**
 * Share or save a generated widget PNG using the Web Share API when supported.
 */
export async function shareWidgetImageBlob(
  blob: Blob,
  filename: string,
  title: string
): Promise<'shared' | 'unsupported' | 'cancelled'> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  try {
    const file = new File([blob], filename, { type: 'image/png' });
    if (typeof navigator.canShare === 'function' && !navigator.canShare({ files: [file] })) {
      return 'unsupported';
    }
    await navigator.share({
      title,
      files: [file],
    });
    return 'shared';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export function getWidgetAbsoluteUrl(type: WidgetType): string {
  if (typeof window === 'undefined') return `/?widget=${type}`;
  if (window.location.protocol === 'file:') return `./index.html?widget=${type}`;
  return `${window.location.origin}/?widget=${type}`;
}

/**
 * Swap the page's <link rel="manifest"> dynamically so that when a user selects
 * "Add to Home Screen" from ?widget=<type>, Android/Chrome pins THAT specific
 * widget URL instead of falling back to start_url "/".
 */
export function applyWidgetManifest(type: WidgetType): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }
  const prevTitle = document.title;
  const meta = WIDGET_META[type];
  document.title = meta.manifestName;

  const appleTitle = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
  const prevAppleTitle = appleTitle?.getAttribute('content') || null;
  if (appleTitle) {
    appleTitle.setAttribute('content', meta.shortName);
  }

  // Skip dynamic manifest blob inside file:// WebView (APK shell)
  if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
    return () => {
      document.title = prevTitle;
      if (appleTitle && prevAppleTitle) {
        appleTitle.setAttribute('content', prevAppleTitle);
      }
    };
  }

  const origin = window.location.origin;
  const widgetManifest = {
    id: `/?widget=${type}`,
    name: meta.manifestName,
    short_name: meta.shortName,
    description: meta.desc,
    start_url: `${origin}/?widget=${type}`,
    scope: `${origin}/`,
    display: 'standalone',
    orientation: 'portrait',
    theme_color: '#8C6819',
    background_color: '#1A1816',
    icons: [
      {
        src: `${origin}/pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${origin}/pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${origin}/pwa-maskable-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  const blob = new Blob([JSON.stringify(widgetManifest)], {
    type: 'application/manifest+json',
  });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  const prevHref = link?.getAttribute('href') || '/manifest.webmanifest';
  if (link) {
    link.setAttribute('href', blobUrl);
  }

  return () => {
    document.title = prevTitle;
    if (appleTitle && prevAppleTitle) {
      appleTitle.setAttribute('content', prevAppleTitle);
    }
    if (link) {
      link.setAttribute('href', prevHref);
    }
    URL.revokeObjectURL(blobUrl);
  };
}
