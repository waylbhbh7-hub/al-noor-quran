import { CityLocation, PrayerTime } from '../types';

export const POPULAR_CITIES: CityLocation[] = [
  { name: 'القاهرة', country: 'مصر', latitude: 30.0444, longitude: 31.2357, timezone: 2 },
  { name: 'الإسكندرية', country: 'مصر', latitude: 31.2001, longitude: 29.9187, timezone: 2 },
  { name: 'مكة المكرمة', country: 'السعودية', latitude: 21.4225, longitude: 39.8262, timezone: 3 },
  { name: 'المدينة المنورة', country: 'السعودية', latitude: 24.4672, longitude: 39.6111, timezone: 3 },
  { name: 'الرياض', country: 'السعودية', latitude: 24.7136, longitude: 46.6753, timezone: 3 },
  { name: 'القدس الشريف', country: 'فلسطين', latitude: 31.7683, longitude: 35.2137, timezone: 2 },
  { name: 'دبي', country: 'الإمارات', latitude: 25.2048, longitude: 55.2708, timezone: 4 },
  { name: 'الكويت', country: 'الكويت', latitude: 29.3759, longitude: 47.9774, timezone: 3 },
  { name: 'الدوحة', country: 'قطر', latitude: 25.2854, longitude: 51.5310, timezone: 3 },
  { name: 'عمّان', country: 'الأردن', latitude: 31.9454, longitude: 35.9284, timezone: 3 },
  { name: 'بغداد', country: 'العراق', latitude: 33.3152, longitude: 44.3661, timezone: 3 },
  { name: 'دمشق', country: 'سوريا', latitude: 33.5138, longitude: 36.2765, timezone: 3 },
  { name: 'بيروت', country: 'لبنان', latitude: 33.8938, longitude: 35.5018, timezone: 2 },
  { name: 'طرابلس', country: 'ليبيا', latitude: 32.8872, longitude: 13.1913, timezone: 2 },
  { name: 'تونس', country: 'تونس', latitude: 36.8065, longitude: 10.1815, timezone: 1 },
  { name: 'الجزائر', country: 'الجزائر', latitude: 36.7538, longitude: 3.0588, timezone: 1 },
  { name: 'الرباط', country: 'المغرب', latitude: 34.0209, longitude: -6.8416, timezone: 1 },
  { name: 'الخرطوم', country: 'السودان', latitude: 15.5007, longitude: 32.5599, timezone: 2 },
  { name: 'إسطنبول', country: 'تركيا', latitude: 41.0082, longitude: 28.9784, timezone: 3 },
  { name: 'لندن', country: 'بريطانيا', latitude: 51.5074, longitude: -0.1278, timezone: 0 },
];

export const HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export function calculateQibla(latitude: number, longitude: number): { bearing: number; distanceKm: number } {
  const phiK = (KAABA_LAT * Math.PI) / 180;
  const lambdaK = (KAABA_LNG * Math.PI) / 180;
  const phi = (latitude * Math.PI) / 180;
  const lambda = (longitude * Math.PI) / 180;

  const y = Math.sin(lambdaK - lambda);
  const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda);

  let qibla = (Math.atan2(y, x) * 180) / Math.PI;
  qibla = (qibla + 360) % 360;

  const R = 6371;
  const dLat = phiK - phi;
  const dLon = lambdaK - lambda;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(phi) * Math.cos(phiK) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  return {
    bearing: Math.round(qibla * 10) / 10,
    distanceKm,
  };
}

function normalizeToAsciiDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function getHijriDate(date: Date = new Date()): { day: number; monthName: string; monthIndex: number; year: number; formatted: string } {
  try {
    const formatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(date);
    const rawDay = parts.find(p => p.type === 'day')?.value || '';
    const rawMonth = parts.find(p => p.type === 'month')?.value || '';
    const rawYear = parts.find(p => p.type === 'year')?.value || '';

    const day = parseInt(normalizeToAsciiDigits(rawDay), 10);
    const month = parseInt(normalizeToAsciiDigits(rawMonth), 10);
    const year = parseInt(normalizeToAsciiDigits(rawYear), 10);

    if (!Number.isNaN(day) && !Number.isNaN(month) && !Number.isNaN(year) && month >= 1 && month <= 12 && day >= 1 && day <= 30) {
      const monthName = HIJRI_MONTHS[month - 1];
      return {
        day,
        monthName,
        monthIndex: month,
        year,
        formatted: `${day} ${monthName} ${year} هـ`,
      };
    }
  } catch {
    // Fall through to astronomical calculation below
  }

  // Fallback astronomical (tabular Islamic) calculation
  const jd = Math.floor((date.getTime() / 86400000) + 2440587.5);
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j = (Math.floor((10985 - l2) / 5316)) * (Math.floor((50 * l2) / 17719)) + (Math.floor(l2 / 5670)) * (Math.floor((43 * l2) / 15238));
  const l3 = l2 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  const m = Math.floor((24 * l3) / 709);
  const d = l3 - Math.floor((709 * m) / 24);
  const y = 30 * n + j - 30;

  const safeMonth = Math.min(12, Math.max(1, m));
  const monthName = HIJRI_MONTHS[safeMonth - 1];
  return {
    day: d,
    monthName,
    monthIndex: safeMonth,
    year: y,
    formatted: `${d} ${monthName} ${y} هـ`,
  };
}

export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  timeZoneOffsetHours?: number
): PrayerTime[] {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();

  let a = Math.floor((14 - month) / 12);
  let y = year + 4800 - a;
  let m = month + 12 * a - 3;
  let jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  let dDays = jd - 2451545.0;

  let g = (357.529 + 0.98560028 * dDays) % 360;
  if (g < 0) g += 360;
  let gRad = (g * Math.PI) / 180;

  let q = (280.459 + 0.98564736 * dDays) % 360;
  if (q < 0) q += 360;

  let L = (q + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad)) % 360;
  if (L < 0) L += 360;
  let LRad = (L * Math.PI) / 180;

  let e = 23.439 - 0.00000036 * dDays;
  let eRad = (e * Math.PI) / 180;

  let sinDec = Math.sin(eRad) * Math.sin(LRad);
  let decRad = Math.asin(sinDec);

  let raRad = Math.atan2(Math.cos(eRad) * Math.sin(LRad), Math.cos(LRad));
  let raDeg = (raRad * 180) / Math.PI;
  if (raDeg < 0) raDeg += 360;

  let qHours = q / 15;
  let raHours = raDeg / 15;
  let eqTimeMin = (qHours - raHours) * 60;

  const tz = timeZoneOffsetHours !== undefined ? timeZoneOffsetHours : -d.getTimezoneOffset() / 60;
  let noonUtcHours = 12 - (lng / 15) - (eqTimeMin / 60);
  let noonLocalHours = noonUtcHours + tz;

  const latRad = (lat * Math.PI) / 180;

  const sunAngleHours = (angleBelowHorizonDeg: number): number => {
    const altRad = (-angleBelowHorizonDeg * Math.PI) / 180;
    const cosHA = (Math.sin(altRad) - Math.sin(latRad) * Math.sin(decRad)) /
                  (Math.cos(latRad) * Math.cos(decRad));
    if (cosHA > 1) return 0;
    if (cosHA < -1) return 12;
    const haRad = Math.acos(cosHA);
    return (haRad * 180 / Math.PI) / 15;
  };

  const fajrHours = sunAngleHours(19.5);
  const sunriseHours = sunAngleHours(0.833);
  const sunsetHours = sunriseHours;
  const ishaHours = sunAngleHours(17.5);

  const noonZenith = Math.abs(latRad - decRad);
  const asrAltRad = Math.atan(1 / (1 + Math.tan(noonZenith)));
  const cosAsrHA = (Math.sin(asrAltRad) - Math.sin(latRad) * Math.sin(decRad)) /
                   (Math.cos(latRad) * Math.cos(decRad));
  const asrHA = (Math.acos(Math.max(-1, Math.min(1, cosAsrHA))) * 180 / Math.PI) / 15;

  const hoursToTime = (h: number): { timeStr: string; timestamp: number } => {
    let normalized = (h % 24 + 24) % 24;
    let hh = Math.floor(normalized);
    let mm = Math.floor((normalized - hh) * 60);
    
    const pDate = new Date(d);
    pDate.setHours(hh, mm, 0, 0);

    const period = hh >= 12 ? 'م' : 'ص';
    const displayH = hh % 12 === 0 ? 12 : hh % 12;
    const displayM = String(mm).padStart(2, '0');
    return {
      timeStr: `${displayH}:${displayM} ${period}`,
      timestamp: pDate.getTime(),
    };
  };

  const fajr = hoursToTime(noonLocalHours - fajrHours);
  const sunrise = hoursToTime(noonLocalHours - sunriseHours);
  const dhuhr = hoursToTime(noonLocalHours);
  const asr = hoursToTime(noonLocalHours + asrHA);
  const maghrib = hoursToTime(noonLocalHours + sunsetHours);
  const isha = hoursToTime(noonLocalHours + ishaHours);

  const prayers: PrayerTime[] = [
    { id: 'fajr', name: 'الفجر', timeStr: fajr.timeStr, timestamp: fajr.timestamp },
    { id: 'sunrise', name: 'الشروق', timeStr: sunrise.timeStr, timestamp: sunrise.timestamp },
    { id: 'dhuhr', name: 'الظهر', timeStr: dhuhr.timeStr, timestamp: dhuhr.timestamp },
    { id: 'asr', name: 'العصر', timeStr: asr.timeStr, timestamp: asr.timestamp },
    { id: 'maghrib', name: 'المغرب', timeStr: maghrib.timeStr, timestamp: maghrib.timestamp },
    { id: 'isha', name: 'العشاء', timeStr: isha.timeStr, timestamp: isha.timestamp },
  ];

  const now = Date.now();
  let foundNext = false;
  for (const prayer of prayers) {
    if (prayer.timestamp > now) {
      prayer.isNext = true;
      foundNext = true;
      break;
    }
  }

  if (!foundNext) {
    prayers[0].isNext = true;
  }

  return prayers;
}
