import React, { useEffect, useState } from 'react';
import { Bell, Pause, Play, Volume2, X } from 'lucide-react';
import {
  AdhanPlaybackState,
  dismissAdhanBanner,
  playAdhanAudio,
  stopAdhanAudio,
  subscribeAdhanState,
} from '../utils/adhanScheduler';

export const AdhanAlertBanner: React.FC = () => {
  const [adhanState, setAdhanState] = useState<AdhanPlaybackState | null>(null);

  useEffect(() => {
    return subscribeAdhanState(setAdhanState);
  }, []);

  if (!adhanState?.banner?.visible) return null;

  const { banner, isPlaying, activeTrackId } = adhanState;

  return (
    <div
      className="fixed top-16 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm z-50 animate-in slide-in-from-top-3 duration-200"
      dir="rtl"
    >
      <div
        className={`rounded-2xl p-3.5 shadow-2xl border backdrop-blur-xl text-white ${
          banner.type === 'adhan'
            ? 'bg-[#2A2013]/95 border-[#D4AF37]/70'
            : 'bg-[#102926]/95 border-emerald-400/50'
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                banner.type === 'adhan'
                  ? 'bg-[#D4AF37]/25 text-[#F6DE99]'
                  : 'bg-emerald-500/25 text-emerald-300'
              }`}
            >
              {banner.type === 'adhan' ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-sm font-bold text-[#FCE194] truncate">
                {banner.title}
              </h4>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                {banner.body}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              dismissAdhanBanner();
            }}
            className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            title="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {banner.type === 'adhan' && (
          <div className="mt-2.5 flex items-center gap-2">
            {isPlaying ? (
              <button
                onClick={stopAdhanAudio}
                className="flex-1 py-1.5 px-3 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>إيقاف الأذان</span>
              </button>
            ) : (
              <button
                onClick={() => playAdhanAudio(activeTrackId, banner.title)}
                className="flex-1 py-1.5 px-3 rounded-xl bg-[#8C6819] hover:bg-[#725310] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>تشغيل الأذان</span>
              </button>
            )}
            <button
              onClick={() => {
                stopAdhanAudio();
                dismissAdhanBanner();
              }}
              className="py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
