import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Repeat,
  Play,
  Pause,
  Mic,
  Square,
} from 'lucide-react';
import { SURAHS } from '../data/surahs';
import { RECITERS, getSurahAudioUrl } from '../data/reciters';
import { useTheme } from '../context/ThemeContext';

interface HifzRepeatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSurahNumber: number;
}

export const HifzRepeatModal: React.FC<HifzRepeatModalProps> = ({
  isOpen,
  onClose,
  currentSurahNumber,
}) => {
  const { themeMode, glassMenus, isDarkSurface } = useTheme();
  const isGlassActive = glassMenus || themeMode === 'glass';

  const [selectedSurah, setSelectedSurah] = useState<number>(currentSurahNumber);
  const [selectedReciterId, setSelectedReciterId] = useState<string>('husary');
  const [repeatCount, setRepeatCount] = useState<number>(5);
  const [currentRepeat, setCurrentRepeat] = useState<number>(0);
  const [delaySeconds, setDelaySeconds] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isWaitingDelay, setIsWaitingDelay] = useState<boolean>(false);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [micError, setMicError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSelectedSurah(currentSurahNumber);
  }, [currentSurahNumber]);

  if (!isOpen) return null;

  const surahInfo = SURAHS.find(s => s.number === selectedSurah) || SURAHS[0];
  const reciter = RECITERS.find(r => r.id === selectedReciterId) || RECITERS[0];
  const audioSourceUrl = getSurahAudioUrl(reciter.serverUrl, surahInfo.number);

  const startPlayback = () => {
    if (!audioRef.current) return;
    setCurrentRepeat(1);
    setIsPlaying(true);
    setIsWaitingDelay(false);
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(console.warn);
  };

  const stopPlayback = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
    setIsWaitingDelay(false);
  };

  const handleAudioEnded = () => {
    if (currentRepeat < repeatCount) {
      setIsWaitingDelay(true);
      setTimeout(() => {
        if (audioRef.current) {
          setCurrentRepeat(r => r + 1);
          setIsWaitingDelay(false);
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(console.warn);
        }
      }, delaySeconds * 1000);
    } else {
      setIsPlaying(false);
      setIsWaitingDelay(false);
      setCurrentRepeat(0);
    }
  };

  const startRecording = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } catch {
      setMicError('يرجى السماح بالوصول إلى الميكروفون لتسجيل تلاوتك.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
      }
    }
  };

  const selectClass =
    themeMode === 'glass'
      ? 'themed-input w-full text-xs font-semibold rounded-xl px-3 py-2 border focus:outline-hidden cursor-pointer'
      : isDarkSurface
        ? 'w-full text-xs font-semibold bg-[#24242B] border border-zinc-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-hidden cursor-pointer'
        : 'w-full text-xs font-semibold bg-white border border-[#D5C7AA] rounded-xl px-3 py-2 text-[#2E2820] focus:outline-hidden focus:ring-1 focus:ring-[#8C6819] cursor-pointer';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={() => {
        stopPlayback();
        stopRecording();
        onClose();
      }}
    >
      <div
        className={`w-full max-w-xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-right border ${
          isGlassActive
            ? 'ios-glass-sheet'
            : isDarkSurface
              ? 'bg-[#1C1C22] border-zinc-700 text-slate-100'
              : 'bg-[#FAF7F2] border-[#D5C7AA] text-[#2E2820]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <audio
          ref={audioRef}
          src={audioSourceUrl}
          onEnded={handleAudioEnded}
          onPause={() => {
            if (!isWaitingDelay) setIsPlaying(false);
          }}
        />
        {recordedAudioUrl && (
          <audio ref={userAudioRef} src={recordedAudioUrl} />
        )}

        {/* Header */}
        <div
          className={`px-5 py-3.5 flex items-center justify-between border-b ${
            themeMode === 'glass'
              ? 'bg-white/[0.06] border-white/15'
              : isDarkSurface
                ? 'bg-white/[0.04] border-zinc-800'
                : 'bg-[#F4EEDF] border-[#E3D9C3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isDarkSurface ? 'bg-amber-400/20 text-amber-300' : 'bg-[#EADBBB] text-[#8C6819]'
              }`}
            >
              <Repeat className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                مُكرّر الآيات للتثبيت والتدقيق الذاتي
              </h3>
              <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                أداة الحفظ المتقن وترديد الآيات ومقارنة تلاوتك
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopPlayback();
              stopRecording();
              onClose();
            }}
            className={`p-1.5 rounded-full cursor-pointer ${
              isDarkSurface ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-[#786C5A] hover:text-[#2E2820] hover:bg-[#EBE2CF]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className={`p-5 overflow-y-auto space-y-5 text-xs sm:text-sm ${isDarkSurface ? 'text-slate-200' : 'text-[#3E3529]'}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`font-bold block mb-1.5 text-xs ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                السورة المراد حفظها:
              </label>
              <select
                value={selectedSurah}
                onChange={(e) => {
                  stopPlayback();
                  setSelectedSurah(parseInt(e.target.value, 10));
                }}
                className={selectClass}
              >
                {SURAHS.map(s => (
                  <option key={s.number} value={s.number}>
                    {s.number}. سورة {s.name} ({s.numberOfAyahs} آيات)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`font-bold block mb-1.5 text-xs ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                القارئ المعلم:
              </label>
              <select
                value={selectedReciterId}
                onChange={(e) => {
                  stopPlayback();
                  setSelectedReciterId(e.target.value);
                }}
                className={selectClass}
              >
                {RECITERS.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.style})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={`p-4 border rounded-2xl space-y-4 ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-white border-[#E3D9C3]'}`}>
            <div>
              <label className={`font-bold block mb-2 text-xs ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                عدد مرات تكرار المقطع:
              </label>
              <div className="flex items-center gap-2">
                {[3, 5, 7, 10, 20].map(cnt => (
                  <button
                    key={cnt}
                    onClick={() => setRepeatCount(cnt)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border ${
                      repeatCount === cnt
                        ? themeMode === 'glass'
                          ? 'bg-amber-400/25 text-amber-100 border-amber-300/50'
                          : 'bg-[#8C6819] text-white border-[#8C6819]'
                        : isDarkSurface
                          ? 'bg-white/8 text-slate-200 border-white/15 hover:bg-white/15'
                          : 'bg-[#FAF7F2] text-[#4D4030] border-[#DCD0B5] hover:bg-[#F2EBDC]'
                    }`}
                  >
                    {cnt}×
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={`font-bold block mb-2 text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#6E604E]'}`}>
                فترة الانتظار بين التكرارات للترديد بعد الشيخ:
              </label>
              <div className="flex items-center gap-2">
                {[2, 3, 5, 8].map(sec => (
                  <button
                    key={sec}
                    onClick={() => setDelaySeconds(sec)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border ${
                      delaySeconds === sec
                        ? isDarkSurface
                          ? 'bg-sky-400/25 text-sky-100 border-sky-300/45'
                          : 'bg-[#3D3325] text-white border-[#3D3325]'
                        : isDarkSurface
                          ? 'bg-white/8 text-slate-200 border-white/15 hover:bg-white/15'
                          : 'bg-[#FAF7F2] text-[#4D4030] border-[#DCD0B5] hover:bg-[#F2EBDC]'
                    }`}
                  >
                    {sec} ثوانٍ
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div>
                {isPlaying ? (
                  <span className={`text-xs font-bold flex items-center gap-1.5 ${isDarkSurface ? 'text-amber-300' : 'text-[#8C6819]'}`}>
                    {isWaitingDelay ? (
                      <span>وقت الترديد بعد الشيخ...</span>
                    ) : (
                      <span>التكرار رقم {currentRepeat} من {repeatCount}</span>
                    )}
                  </span>
                ) : (
                  <span className={`text-xs ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                    جاهز للتكرار والتثبيت
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isPlaying ? (
                  <button
                    onClick={stopPlayback}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#8C6819] text-white text-xs font-bold rounded-xl hover:bg-[#725310] transition-colors cursor-pointer"
                  >
                    <Pause className="w-4 h-4" />
                    <span>إيقاف التكرار</span>
                  </button>
                ) : (
                  <button
                    onClick={startPlayback}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#8C6819] text-white text-xs font-bold rounded-xl hover:bg-[#725310] transition-colors cursor-pointer shadow-2xs"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>بدء التكرار</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className={`p-4 border rounded-2xl space-y-3 ${themeMode === 'glass' ? 'themed-subcard' : isDarkSurface ? 'bg-[#24242B] border-zinc-700' : 'bg-[#FAF5EA] border-[#E0D4BA]'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className={`font-bold text-xs ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                  التسجيل والتدقيق الذاتي بصوتك:
                </h4>
                <p className={`text-[11px] ${isDarkSurface ? 'text-slate-300' : 'text-[#7A6C58]'}`}>
                  سجل تلاوتك لتسمع نفسك وتقارنها بتلاوة الشيخ المتقن
                </p>
              </div>

              {isRecording ? (
                <button
                  onClick={stopRecording}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>إيقاف ({recordingSeconds} ث)</span>
                </button>
              ) : (
                <button
                  onClick={startRecording}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs ${
                    themeMode === 'glass'
                      ? 'ios-glass-tile text-amber-200'
                      : isDarkSurface
                        ? 'bg-zinc-800 border-zinc-700 text-amber-300 hover:bg-zinc-700'
                        : 'bg-white border-[#D5C7AA] hover:bg-[#F2EBDC] text-[#8C6819]'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>تسجيل صوتك</span>
                </button>
              )}
            </div>

            {micError && (
              <p className="text-xs text-rose-400 font-medium">{micError}</p>
            )}

            {recordedAudioUrl && (
              <div className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 ${isDarkSurface ? 'bg-white/10 border-white/15' : 'bg-white border-[#E3D9C3]'}`}>
                <span className={`text-xs font-semibold ${isDarkSurface ? 'text-white' : 'text-[#2E2820]'}`}>
                  تسجيلك الأخير
                </span>
                <button
                  onClick={() => {
                    if (userAudioRef.current) {
                      userAudioRef.current.currentTime = 0;
                      userAudioRef.current.play();
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1 bg-[#8C6819] text-white text-xs font-bold rounded-lg hover:bg-[#725310] transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>سماع تسجيلك</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          className={`px-5 py-3 text-left border-t ${
            themeMode === 'glass'
              ? 'bg-white/[0.06] border-white/15'
              : isDarkSurface
                ? 'bg-white/[0.04] border-zinc-800'
                : 'bg-[#F4EEDF] border-[#E3D9C3]'
          }`}
        >
          <button
            onClick={() => {
              stopPlayback();
              stopRecording();
              onClose();
            }}
            className={`px-4 py-2 border text-xs font-bold rounded-xl transition-colors cursor-pointer ${
              themeMode === 'glass'
                ? 'ios-glass-tile text-white'
                : isDarkSurface
                  ? 'bg-zinc-800 border-zinc-700 text-slate-200 hover:bg-zinc-700'
                  : 'bg-white border-[#D5C7AA] hover:bg-[#EBE2CF] text-[#4A3F30]'
            }`}
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
