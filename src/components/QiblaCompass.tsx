import React, { useState, useEffect } from 'react';
import { MapPin, Crosshair, Info } from 'lucide-react';
import { POPULAR_CITIES, calculateQibla } from '../utils/prayerTimes';
import { CityLocation } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export const QiblaCompass: React.FC = () => {
  const { themeMode, isDarkSurface } = useTheme();
  const { t, language } = useLanguage();
  const locale = language === 'en' ? 'en-US' : language === 'fr' ? 'fr-FR' : language === 'ur' ? 'ur-PK' : 'ar-EG';
  const [selectedCity, setSelectedCity] = useState<CityLocation>(() => {
    const saved = localStorage.getItem('alnoor_city');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return POPULAR_CITIES[0];
      }
    }
    return POPULAR_CITIES[0];
  });

  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [hasCompassSupport, setHasCompassSupport] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState(false);

  const qiblaData = calculateQibla(selectedCity.latitude, selectedCity.longitude);

  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      let heading = 0;
      const eventWithCompass = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof eventWithCompass.webkitCompassHeading !== 'undefined') {
        heading = eventWithCompass.webkitCompassHeading;
        setHasCompassSupport(true);
      } else if (e.alpha !== null) {
        heading = (360 - e.alpha) % 360;
        setHasCompassSupport(true);
      }
      setDeviceHeading(Math.round(heading));
    };

    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('deviceorientation', handleOrientation, true);
      }
    };
  }, []);

  const requestCompassPermission = async () => {
    const DevOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DevOrient.requestPermission === 'function') {
      try {
        await DevOrient.requestPermission();
      } catch (err) {
        console.warn('Compass permission error:', err);
      }
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = Math.round(pos.coords.latitude * 1000) / 1000;
        const lng = Math.round(pos.coords.longitude * 1000) / 1000;
        const tz = -new Date().getTimezoneOffset() / 60;
        const customLoc: CityLocation = {
          name: 'موقعي الحالي',
          country: 'إحداثيات GPS',
          latitude: lat,
          longitude: lng,
          timezone: tz,
        };
        setSelectedCity(customLoc);
        localStorage.setItem('alnoor_city', JSON.stringify(customLoc));
      },
      () => {
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const needleAngle = hasCompassSupport
    ? (qiblaData.bearing - deviceHeading + 360) % 360
    : qiblaData.bearing;

  const isAligned = hasCompassSupport && Math.abs(needleAngle) <= 4;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col items-center">
      <div className="text-center mb-5">
        <h2 className={`text-xl sm:text-2xl font-bold font-amiri mb-1 ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
          {t.qiblaTitle}
        </h2>
        <p className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
          ﴿ فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ وَحَيْثُ مَا كُنتُمْ فَوَلُّوا وُجُوهَكُمْ شَطْرَهُ ﴾
        </p>
      </div>

      <div
        className={`w-full max-w-md border rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-2xs mb-6 ${
          themeMode === 'glass'
            ? 'themed-card'
            : themeMode === 'dark'
              ? 'bg-[#1D1D22] border-zinc-800'
              : themeMode === 'white'
                ? 'bg-white border-slate-200'
                : 'bg-[#FAF5EA] border-[#E3D8C2]'
        }`}
      >
        <div className="flex items-center gap-2 flex-1">
          <MapPin className={`w-4 h-4 shrink-0 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
          <select
            value={selectedCity.name === 'موقعي الحالي' ? 'gps' : selectedCity.name}
            onChange={(e) => {
              if (e.target.value === 'gps') {
                handleDetectLocation();
              } else {
                const c = POPULAR_CITIES.find(city => city.name === e.target.value);
                if (c) {
                  setSelectedCity(c);
                  localStorage.setItem('alnoor_city', JSON.stringify(c));
                }
              }
            }}
            className={`w-full text-xs font-semibold border rounded-xl px-2.5 py-2 focus:outline-hidden cursor-pointer ${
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
            {POPULAR_CITIES.map(c => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.country})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleDetectLocation}
          disabled={isLocating}
          className={`p-2 border rounded-xl transition-colors cursor-pointer shrink-0 ${
            themeMode === 'glass'
              ? 'ios-glass-tile text-amber-200'
              : isDarkSurface
                ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-amber-400'
                : 'bg-[#F2EBDC] hover:bg-[#EAE0CE] border-[#DDD0B7] text-[#8C6819]'
          }`}
          title="تحديد الموقع الجغرافي بالـ GPS"
        >
          <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="relative my-4 flex items-center justify-center">
        <div
          className={`w-72 h-72 sm:w-80 sm:h-80 rounded-full border-8 transition-colors duration-500 relative flex items-center justify-center shadow-xl ${
            isAligned
              ? themeMode === 'glass'
                ? 'border-emerald-400 bg-emerald-500/15 backdrop-blur-xl'
                : isDarkSurface
                  ? 'border-emerald-500 bg-emerald-950/50'
                  : 'border-emerald-600 bg-[#F4F9F4]'
              : themeMode === 'glass'
                ? 'border-amber-300/60 glass-card-surface'
                : isDarkSurface
                  ? 'border-amber-500/70 bg-gradient-to-b from-[#25252C] to-[#17171B]'
                  : 'border-[#C59B27] bg-gradient-to-b from-[#FAF6ED] to-[#EFE4CC]'
          }`}
          style={{
            boxShadow: isDarkSurface
              ? '0 16px 36px -5px rgba(0, 0, 0, 0.55), inset 0 2px 8px rgba(255,255,255,0.12)'
              : '0 12px 30px -5px rgba(60, 45, 20, 0.2), inset 0 2px 6px rgba(0,0,0,0.08)',
          }}
        >
          <div className="absolute inset-2 rounded-full border border-dashed border-[#B89230]/45" />

          <span className={`absolute top-3 text-xs font-bold font-mono ${isDarkSurface ? 'text-rose-300' : 'text-red-800'}`}>
            {t.qiblaNorth}
          </span>
          <span className={`absolute bottom-3 text-xs font-bold font-mono ${isDarkSurface ? 'text-slate-300' : 'text-[#6B5E4A]'}`}>
            {t.qiblaSouth}
          </span>
          <span className={`absolute right-3 text-xs font-bold font-mono ${isDarkSurface ? 'text-slate-300' : 'text-[#6B5E4A]'}`}>
            {t.qiblaEast}
          </span>
          <span className={`absolute left-3 text-xs font-bold font-mono ${isDarkSurface ? 'text-slate-300' : 'text-[#6B5E4A]'}`}>
            {t.qiblaWest}
          </span>

          <div
            className="absolute inset-0 pointer-events-none transition-transform duration-300"
            style={{ transform: `rotate(${needleAngle}deg)` }}
          >
            <div className="absolute top-7 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <div className="w-6 h-6 bg-[#2B2319] border-2 border-[#D4AF37] rounded-sm flex items-center justify-center shadow-md">
                <div className="w-full h-1 bg-[#D4AF37] mb-1" />
              </div>
              <span className={`text-[10px] font-bold mt-0.5 whitespace-nowrap ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                {t.qiblaKaaba}
              </span>
            </div>
          </div>

          <div
            className="w-full h-full absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${needleAngle}deg)` }}
          >
            <div className="w-3 h-28 bg-gradient-to-t from-[#B8860B] to-emerald-600 rounded-t-full shadow-md -translate-y-14 flex items-start justify-center pt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
            <div className="w-2.5 h-20 bg-[#6E604E] rounded-b-full shadow-sm translate-y-10" />
            <div className="absolute w-7 h-7 rounded-full bg-gradient-to-br from-[#F5E2A8] to-[#99781E] border-2 border-white shadow-md flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-[#3D2E1E]" />
            </div>
          </div>

          <div
            className={`w-36 h-36 rounded-full border pointer-events-none flex items-center justify-center ${
              isDarkSurface ? 'border-white/20' : 'border-[#D5C7AA]/60'
            }`}
          >
            <span className={`text-xl font-bold font-mono ${isDarkSurface ? 'text-white' : 'text-[#4A3D2A]'}`}>
              {qiblaData.bearing}°
            </span>
          </div>
        </div>
      </div>

      {hasCompassSupport ? (
        <div
          className={`mt-3 px-4 py-2 rounded-full text-xs font-bold transition-all border ${
            isAligned
              ? isDarkSurface
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                : 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-xs'
              : themeMode === 'glass'
                ? 'ios-glass-tile text-amber-200'
                : isDarkSurface
                  ? 'bg-zinc-800 text-amber-300 border-zinc-700'
                  : 'bg-[#F2E8D3] text-[#785E22] border-[#DFCFAE]'
          }`}
        >
          {isAligned ? t.qiblaAligned : t.qiblaTurnHint}
        </div>
      ) : (
        <button
          onClick={requestCompassPermission}
          className={`mt-3 px-4 py-2 text-xs border rounded-full transition-colors cursor-pointer ${
            themeMode === 'glass'
              ? 'ios-glass-tile text-amber-200'
              : isDarkSurface
                ? 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 border-zinc-700'
                : 'text-[#8C6819] bg-[#F2EBDC] hover:bg-[#EAE0CE] border-[#DDD0B7]'
          }`}
        >
          {t.qiblaEnableCompass}
        </button>
      )}

      <div className="w-full max-w-md mt-6 grid grid-cols-2 gap-3">
        <div
          className={`p-3.5 border rounded-2xl text-center ${
            themeMode === 'glass'
              ? 'themed-subcard'
              : isDarkSurface
                ? 'bg-[#1D1D22] border-zinc-800'
                : 'bg-white border-[#E3D9C3]'
          }`}
        >
          <span className={`text-[11px] block mb-0.5 ${isDarkSurface ? 'text-slate-400' : 'text-[#8C7D6A]'}`}>
            {t.qiblaBearingLabel}
          </span>
          <span className={`text-lg font-bold font-mono ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
            {qiblaData.bearing}°
          </span>
        </div>
        <div
          className={`p-3.5 border rounded-2xl text-center ${
            themeMode === 'glass'
              ? 'themed-subcard'
              : isDarkSurface
                ? 'bg-[#1D1D22] border-zinc-800'
                : 'bg-white border-[#E3D9C3]'
          }`}
        >
          <span className={`text-[11px] block mb-0.5 ${isDarkSurface ? 'text-slate-400' : 'text-[#8C7D6A]'}`}>
            {t.qiblaDistanceLabel}
          </span>
          <span className={`text-lg font-bold font-mono ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
            {qiblaData.distanceKm.toLocaleString(locale)} {t.qiblaKm}
          </span>
        </div>
      </div>

      <div
        className={`w-full max-w-md mt-4 p-3 border rounded-xl text-xs flex items-start gap-2 ${
          themeMode === 'glass'
            ? 'themed-subcard text-slate-300'
            : isDarkSurface
              ? 'bg-[#1A1A1F] border-zinc-800 text-zinc-400'
              : 'bg-[#FAF5EA] border-[#E8DEC7] text-[#7A6C58]'
        }`}
      >
        <Info className={`w-4 h-4 shrink-0 mt-0.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`} />
        <p className="leading-relaxed">
          {t.qiblaTip}
        </p>
      </div>
    </div>
  );
};
