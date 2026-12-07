import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { AudioAyah, SurahDetail, SurahSummary, UserSettings } from '../types';
import {
  fetchAllSurahs,
  fetchSurahAudio,
  fetchSurahDetail,
  RECITERS,
} from '../services/quranApi';

interface AudioViewProps {
  settings: UserSettings;
  initialAudioTarget: { surahNumber: number; ayahNumber?: number } | null;
  onClearAudioTarget: () => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onLogVersesRead: (count: number) => void;
}

type RepeatMode = 'off' | 'verse-once' | 'verse-loop' | 'surah-loop';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const AudioView: React.FC<AudioViewProps> = ({
  settings,
  initialAudioTarget,
  onClearAudioTarget,
  onOpenSurah,
  onLogVersesRead,
}) => {
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(
    initialAudioTarget?.surahNumber ?? 1
  );
  const [selectedReciterId, setSelectedReciterId] = useState<string>(RECITERS[0].id);

  const [audioAyahs, setAudioAyahs] = useState<AudioAyah[]>([]);
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(
    initialAudioTarget?.ayahNumber ? initialAudioTarget.ayahNumber - 1 : 0
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [verseRepeatDone, setVerseRepeatDone] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoPlayRef = useRef(false);

  useEffect(() => {
    fetchAllSurahs()
      .then(setSurahs)
      .catch(() => {
        // Surah dropdown handles fallback label gracefully if index fails
      });
  }, []);

  useEffect(() => {
    if (initialAudioTarget) {
      setSelectedSurahNum(initialAudioTarget.surahNumber);
      setCurrentIndex(initialAudioTarget.ayahNumber ? initialAudioTarget.ayahNumber - 1 : 0);
      shouldAutoPlayRef.current = true;
      onClearAudioTarget();
    }
  }, [initialAudioTarget, onClearAudioTarget]);

  const loadAudioData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [audioList, detail] = await Promise.all([
        fetchSurahAudio(selectedSurahNum, selectedReciterId),
        fetchSurahDetail(selectedSurahNum),
      ]);
      setAudioAyahs(audioList);
      setSurahDetail(detail);
      setCurrentIndex((prev) => (prev < audioList.length ? prev : 0));
      setVerseRepeatDone(0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Quran audio recitation. Please check your connection.'
      );
      setIsPlaying(false);
    } finally {
      setLoading(false);
    }
  }, [selectedSurahNum, selectedReciterId]);

  useEffect(() => {
    loadAudioData();
  }, [loadAudioData]);

  const currentAudioAyah = audioAyahs[currentIndex];
  const currentTextAyah = surahDetail?.ayahs[currentIndex];

  // Sync audio element source when ayah or reciter changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentAudioAyah?.audio) return;

    audio.src = currentAudioAyah.audio;
    audio.playbackRate = playbackRate;
    setCurrentTime(0);
    setDuration(0);

    if (shouldAutoPlayRef.current || isPlaying) {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          shouldAutoPlayRef.current = false;
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, [currentAudioAyah?.audio]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !currentAudioAyah) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
        setError(null);
      } catch {
        setError('Audio playback could not start. Tap play again or verify network access.');
        setIsPlaying(false);
      }
    }
  };

  const handleEnded = () => {
    onLogVersesRead(1);

    if (repeatMode === 'verse-loop') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    if (repeatMode === 'verse-once' && verseRepeatDone < 2) {
      setVerseRepeatDone((n) => n + 1);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    setVerseRepeatDone(0);
    if (currentIndex + 1 < audioAyahs.length) {
      shouldAutoPlayRef.current = true;
      setCurrentIndex((i) => i + 1);
    } else if (repeatMode === 'surah-loop') {
      shouldAutoPlayRef.current = true;
      setCurrentIndex(0);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrevAyah = () => {
    setVerseRepeatDone(0);
    if (currentIndex > 0) {
      shouldAutoPlayRef.current = isPlaying;
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleNextAyah = () => {
    setVerseRepeatDone(0);
    if (currentIndex + 1 < audioAyahs.length) {
      shouldAutoPlayRef.current = isPlaying;
      setCurrentIndex((i) => i + 1);
    }
  };

  const cycleRepeatMode = () => {
    const order: RepeatMode[] = ['off', 'verse-once', 'verse-loop', 'surah-loop'];
    const next = order[(order.indexOf(repeatMode) + 1) % order.length];
    setRepeatMode(next);
    setVerseRepeatDone(0);
  };

  const repeatLabel: Record<RepeatMode, string> = {
    off: 'Repeat Off',
    'verse-once': 'Repeat Ayah 3×',
    'verse-loop': 'Loop Ayah ∞',
    'surah-loop': 'Loop Surah',
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const selectedReciter = RECITERS.find((r) => r.id === selectedReciterId) ?? RECITERS[0];

  return (
    <div className="space-y-6">
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime ?? 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
        onEnded={handleEnded}
        onError={() => {
          setError('Unable to stream this audio verse. Please verify your connection or try another reciter.');
          setIsPlaying(false);
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Tilawat-e-Quran · Synchronized Verse Recitation
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            Quran Audio Player
          </h1>
        </div>
        {surahDetail && (
          <button
            type="button"
            onClick={() => onOpenSurah(selectedSurahNum, currentIndex + 1)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] hover:border-emerald-700/40 text-xs font-medium text-[#0F241D] dark:text-[#F4F7F5] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-amber-300" />
            <span>Open in Quran Reader</span>
          </button>
        )}
      </div>

      {/* Selectors Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
            Select Surah
          </span>
          <select
            value={selectedSurahNum}
            onChange={(e) => {
              setSelectedSurahNum(Number(e.target.value));
              setCurrentIndex(0);
              setIsPlaying(false);
              shouldAutoPlayRef.current = false;
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-sm text-[#0F241D] dark:text-[#F4F7F5] focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
          >
            {surahs.length > 0
              ? surahs.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.englishName} ({s.numberOfAyahs} Ayahs)
                  </option>
                ))
              : Array.from({ length: 114 }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Surah {i + 1}
                  </option>
                ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
            Select Reciter (Qari)
          </span>
          <select
            value={selectedReciterId}
            onChange={(e) => {
              setSelectedReciterId(e.target.value);
              setIsPlaying(false);
              shouldAutoPlayRef.current = false;
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-sm text-[#0F241D] dark:text-[#F4F7F5] focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
          >
            {RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
            Jump to Verse
          </span>
          <select
            value={currentIndex}
            disabled={audioAyahs.length === 0}
            onChange={(e) => {
              shouldAutoPlayRef.current = isPlaying;
              setCurrentIndex(Number(e.target.value));
              setVerseRepeatDone(0);
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-sm text-[#0F241D] dark:text-[#F4F7F5] focus:outline-none focus:ring-2 focus:ring-emerald-700/40 disabled:opacity-50"
          >
            {audioAyahs.map((a, idx) => (
              <option key={a.number} value={idx}>
                Ayah {a.numberInSurah} of {audioAyahs.length}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Main Audio Player Card */}
      <section className="rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5ECE8] dark:border-[#1B382C]">
          <div>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              {selectedReciter.name} · {selectedReciter.style}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
              {surahDetail
                ? `Surah ${surahDetail.surah.englishName}`
                : `Surah ${selectedSurahNum}`}
            </h2>
            <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums mt-0.5">
              {audioAyahs.length > 0
                ? `Ayah ${currentIndex + 1} of ${audioAyahs.length}`
                : 'Preparing recitation...'}
            </p>
          </div>
          <div className="text-right">
            <p className="font-arabic text-2xl text-emerald-900 dark:text-amber-300" dir="rtl" lang="ar">
              {surahDetail?.surah.name || selectedReciter.arabicName}
            </p>
          </div>
        </div>

        {/* Synchronized Verse Display */}
        {loading && (
          <div className="py-10 space-y-4 animate-pulse">
            <div className="h-9 bg-emerald-100/70 dark:bg-emerald-950/70 rounded-lg w-3/4 ml-auto" />
            <div className="h-5 bg-emerald-100/50 dark:bg-emerald-950/50 rounded-lg w-2/3 ml-auto" />
            <div className="h-4 bg-emerald-100/50 dark:bg-emerald-950/50 rounded-lg w-4/5" />
          </div>
        )}

        {!loading && error && (
          <div className="py-6 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
            <button
              type="button"
              onClick={loadAudioData}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer shrink-0"
            >
              Retry Audio
            </button>
          </div>
        )}

        {!loading && currentTextAyah && (
          <div className="py-2 space-y-4">
            <p
              className="font-arabic text-right text-2xl sm:text-3xl leading-loose text-[#0F241D] dark:text-[#F4F7F5]"
              dir="rtl"
              lang="ar"
            >
              {currentTextAyah.arabic}
            </p>
            {(settings.language === 'both' || settings.language === 'urdu') && (
              <p
                className="font-urdu text-right text-lg text-[#2D463D] dark:text-emerald-100/90"
                dir="rtl"
                lang="ur"
              >
                {currentTextAyah.urdu}
              </p>
            )}
            {(settings.language === 'both' || settings.language === 'english') && (
              <p className="text-sm sm:text-base text-[#475D54] dark:text-[#9AB2A7] leading-relaxed">
                {currentTextAyah.english}
              </p>
            )}
          </div>
        )}

        {/* Audio Scrubber */}
        <div className="space-y-2 pt-2">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(currentTime, duration || 1)}
            onChange={handleSeek}
            aria-label="Audio progress bar"
            className="w-full accent-emerald-700 dark:accent-amber-400 cursor-pointer h-2"
          />
          <div className="flex items-center justify-between text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>
              Verse {currentIndex + 1} / {audioAyahs.length || 0}
            </span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={cycleRepeatMode}
            className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              repeatMode !== 'off'
                ? 'border-emerald-700/40 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-900 dark:text-amber-300'
                : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7]'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>{repeatLabel[repeatMode]}</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous Ayah"
              onClick={handlePrevAyah}
              disabled={currentIndex === 0 || loading}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] hover:bg-emerald-50 dark:hover:bg-emerald-950/60 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              type="button"
              aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
              onClick={handlePlayPause}
              disabled={loading || audioAyahs.length === 0}
              className="min-h-[56px] min-w-[56px] inline-flex items-center justify-center rounded-2xl bg-emerald-800 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors disabled:opacity-40 cursor-pointer shadow-sm"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>

            <button
              type="button"
              aria-label="Next Ayah"
              onClick={handleNextAyah}
              disabled={currentIndex + 1 >= audioAyahs.length || loading}
              className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] hover:bg-emerald-50 dark:hover:bg-emerald-950/60 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-[#475D54] dark:text-[#9AB2A7]" />
            {[0.75, 1, 1.25].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setPlaybackRate(rate)}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  playbackRate === rate
                    ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                    : 'text-[#475D54] dark:text-[#9AB2A7] hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                }`}
              >
                {rate}×
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Verse Quick-Play List */}
      {audioAyahs.length > 0 && (
        <section className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            Verses in This Surah
          </h3>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E5ECE8] dark:divide-[#1B382C]">
            {audioAyahs.map((a, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={a.number}
                  type="button"
                  onClick={() => {
                    shouldAutoPlayRef.current = true;
                    setCurrentIndex(idx);
                    setVerseRepeatDone(0);
                  }}
                  className={`w-full min-h-[52px] px-3 py-2.5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F1F7F4] dark:bg-emerald-950/70 text-emerald-900 dark:text-amber-300'
                      : 'hover:bg-[#FAFBF9] dark:hover:bg-emerald-950/30 text-[#0F241D] dark:text-[#F4F7F5]'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums shrink-0">
                    Ayah {a.numberInSurah}
                  </span>
                  <span
                    className="font-arabic text-base truncate text-right"
                    dir="rtl"
                    lang="ar"
                  >
                    {surahDetail?.ayahs[idx]?.arabic || a.text}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
