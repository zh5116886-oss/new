import React, { useEffect, useState, useCallback } from 'react';
import {
  BookOpen,
  Headphones,
  Compass,
  Sparkles,
  ScrollText,
  Bookmark,
  ArrowRight,
  RefreshCw,
  Check,
} from 'lucide-react';
import {
  AppTab,
  BookmarkItem,
  DailyReadingStats,
  ReadingProgress,
  UserSettings,
} from '../types';
import { DAILY_AYAT_REFERENCES, fetchDailyAyat } from '../services/quranApi';

interface HomeViewProps {
  settings: UserSettings;
  readingProgress: ReadingProgress | null;
  dailyStats: DailyReadingStats;
  tasbeehTodayTotal: number;
  bookmarks: BookmarkItem[];
  onNavigate: (tab: AppTab) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onToggleBookmark: (item: BookmarkItem) => void;
  onLogVersesRead: (count: number) => void;
}

interface DailyAyatState {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumberInSurah: number;
  arabic: string;
  urdu: string;
  english: string;
}

function getDayOfYearIndex(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Sabah al-Khayr · Morning Reflection';
  if (hour < 17) return 'As-Salamu Alaykum · Midday Peace';
  return 'Masa al-Khayr · Evening Serenity';
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  readingProgress,
  dailyStats,
  tasbeehTodayTotal,
  bookmarks,
  onNavigate,
  onOpenSurah,
  onToggleBookmark,
  onLogVersesRead,
}) => {
  const [ayatOffset, setAyatOffset] = useState(0);
  const [dailyAyat, setDailyAyat] = useState<DailyAyatState | null>(null);
  const [loadingAyat, setLoadingAyat] = useState(true);
  const [ayatError, setAyatError] = useState<string | null>(null);

  const refIndex = (getDayOfYearIndex() + ayatOffset) % DAILY_AYAT_REFERENCES.length;
  const activeReference = DAILY_AYAT_REFERENCES[refIndex];

  const loadDailyAyat = useCallback(async () => {
    setLoadingAyat(true);
    setAyatError(null);
    try {
      const data = await fetchDailyAyat(activeReference);
      setDailyAyat(data);
    } catch (err) {
      setAyatError(
        err instanceof Error
          ? err.message
          : 'Unable to load Daily Ayat. Please check your connection.'
      );
    } finally {
      setLoadingAyat(false);
    }
  }, [activeReference]);

  useEffect(() => {
    loadDailyAyat();
  }, [loadDailyAyat]);

  const progressRatio = Math.min(
    1,
    settings.dailyVerseGoal > 0 ? dailyStats.versesRead / settings.dailyVerseGoal : 0
  );
  const progressPercent = Math.round(progressRatio * 100);
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringStrokeOffset = ringCircumference * (1 - progressRatio);

  const isDailyBookmarked = dailyAyat
    ? bookmarks.some((b) => b.id === `${dailyAyat.surahNumber}:${dailyAyat.ayahNumberInSurah}`)
    : false;

  const quickCards: {
    tab: AppTab;
    title: string;
    urduTitle: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    {
      tab: 'quran',
      title: 'Holy Quran',
      urduTitle: 'القرآن الكريم',
      subtitle: '114 Surahs · 30 Juz',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      tab: 'audio',
      title: 'Quran Audio',
      urduTitle: 'تلاوتِ قرآن',
      subtitle: 'Reciters · Verse Repeat',
      icon: <Headphones className="w-5 h-5" />,
    },
    {
      tab: 'tasbeeh',
      title: 'Digital Tasbeeh',
      urduTitle: 'تسبیح',
      subtitle: `${tasbeehTodayTotal} Dhikr today`,
      icon: <Sparkles className="w-5 h-5" />,
    },
    {
      tab: 'duas',
      title: 'Duas & Azkar',
      urduTitle: 'دعائیں اور اذکار',
      subtitle: 'Morning · Evening · Daily',
      icon: <ScrollText className="w-5 h-5" />,
    },
    {
      tab: 'hadith',
      title: 'Hadith',
      urduTitle: 'احادیثِ مبارکہ',
      subtitle: 'Bukhari · Muslim · Tirmidhi',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      tab: 'prayer',
      title: 'Prayer & Qibla',
      urduTitle: 'اوقاتِ نماز و قبلہ',
      subtitle: 'Timings · Compass',
      icon: <Compass className="w-5 h-5" />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Islamic Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/10 dark:border-emerald-400/15 bg-gradient-to-br from-emerald-900 via-emerald-800 to-[#064E3B] dark:from-[#0B261E] dark:via-[#0D2E24] dark:to-[#071A14] text-white p-6 sm:p-8 lg:p-10">
        <div className="islamic-pattern-bg absolute inset-0 opacity-30 pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-amber-200/90 tracking-wide">
              {getTimeGreeting()}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-balance">
                Assalamu Alaikum{settings.userName ? `, ${settings.userName}` : ''}
              </h1>
              <span className="font-urdu text-2xl sm:text-3xl text-amber-300" dir="rtl" lang="ur">
                مصباحِ شہزادی
              </span>
            </div>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-xl">
              Your Daily Connection with the Holy Quran. Pause for reflection, read with clarity in
              Arabic, Urdu, and English, and keep your heart anchored in remembrance.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onOpenSurah(
                    readingProgress?.lastSurahNumber ?? 1,
                    readingProgress?.lastAyahNumber ?? 1
                  )
                }
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{readingProgress ? 'Continue Reading' : 'Start with Al-Fatiha'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('prayer')}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-amber-300" />
                <span>Prayer & Qibla</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:flex flex-col items-end text-right shrink-0 space-y-2 border-l border-white/15 pl-8">
            <p className="font-arabic text-2xl text-amber-200 leading-relaxed" dir="rtl" lang="ar">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <p className="text-xs text-emerald-100/75">
              In the name of Allah, the Entirely Merciful, the Especially Merciful
            </p>
          </div>
        </div>
      </section>

      {/* Continue Reading + Daily Progress Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Continue Reading */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Continue Reading
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
                {readingProgress
                  ? `Surah ${readingProgress.lastSurahEnglishName}`
                  : 'Surah Al-Fatiha'}
              </h2>
              <p className="text-sm text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                {readingProgress
                  ? `Surah ${readingProgress.lastSurahNumber} · Ayah ${readingProgress.lastAyahNumber}`
                  : 'Surah 1 · Ayah 1 · The Opening'}
              </p>
            </div>
            <div className="text-right">
              <span
                className="font-arabic text-2xl text-emerald-800 dark:text-amber-300"
                dir="rtl"
                lang="ar"
              >
                {readingProgress?.lastSurahName || 'سُورَةُ ٱلْفَاتِحَةِ'}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5ECE8] dark:border-[#1B382C] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
              {bookmarks.length} {bookmarks.length === 1 ? 'bookmark' : 'bookmarks'} saved locally
            </span>
            <button
              type="button"
              onClick={() =>
                onOpenSurah(
                  readingProgress?.lastSurahNumber ?? 1,
                  readingProgress?.lastAyahNumber ?? 1
                )
              }
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Resume Surah</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Daily Reading & Dhikr Progress */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 flex items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="6"
                  className="stroke-emerald-100 dark:stroke-emerald-950"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringStrokeOffset}
                  className="stroke-emerald-700 dark:stroke-amber-400 transition-all duration-300"
                />
              </svg>
              <span className="absolute text-sm font-bold tabular-nums text-[#0F241D] dark:text-[#F4F7F5]">
                {progressPercent}%
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Daily Progress
              </p>
              <p className="text-lg font-semibold tabular-nums text-[#0F241D] dark:text-[#F4F7F5]">
                {dailyStats.versesRead} / {settings.dailyVerseGoal} Verses
              </p>
              <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                {tasbeehTodayTotal} Dhikr counted today
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onLogVersesRead(1)}
            title="Log 1 verse read"
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-xs font-medium text-emerald-800 dark:text-emerald-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            +1 Ayah
          </button>
        </div>
      </section>

      {/* Daily Ayat */}
      <section className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5ECE8] dark:border-[#1B382C]">
          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Daily Ayat · Verified Quran API
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
              {dailyAyat
                ? `${dailyAyat.surahEnglishName} · Ayah ${dailyAyat.ayahNumberInSurah}`
                : `Reference ${activeReference}`}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {dailyAyat && (
              <button
                type="button"
                onClick={() =>
                  onToggleBookmark({
                    id: `${dailyAyat.surahNumber}:${dailyAyat.ayahNumberInSurah}`,
                    surahNumber: dailyAyat.surahNumber,
                    surahName: dailyAyat.surahName,
                    surahEnglishName: dailyAyat.surahEnglishName,
                    ayahNumberInSurah: dailyAyat.ayahNumberInSurah,
                    arabicSnippet: dailyAyat.arabic,
                    urduSnippet: dailyAyat.urdu,
                    englishSnippet: dailyAyat.english,
                    savedAt: new Date().toISOString(),
                  })
                }
                aria-label={isDailyBookmarked ? 'Remove bookmark' : 'Bookmark daily ayat'}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  isDailyBookmarked
                    ? 'border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7] hover:text-emerald-800 dark:hover:text-emerald-300'
                }`}
              >
                {isDailyBookmarked ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setAyatOffset((prev) => prev + 1)}
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-xs font-medium text-[#0F241D] dark:text-[#F4F7F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Another Ayat</span>
            </button>
          </div>
        </div>

        {loadingAyat && (
          <div className="py-8 space-y-4 animate-pulse">
            <div className="h-8 bg-emerald-100/70 dark:bg-emerald-950/70 rounded-lg w-3/4 ml-auto" />
            <div className="h-5 bg-emerald-100/50 dark:bg-emerald-950/50 rounded-lg w-2/3 ml-auto" />
            <div className="h-4 bg-emerald-100/50 dark:bg-emerald-950/50 rounded-lg w-4/5" />
          </div>
        )}

        {!loadingAyat && ayatError && (
          <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-rose-700 dark:text-rose-300">{ayatError}</p>
            <button
              type="button"
              onClick={loadDailyAyat}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-700 transition-colors cursor-pointer shrink-0"
            >
              Retry Connection
            </button>
          </div>
        )}

        {!loadingAyat && !ayatError && dailyAyat && (
          <div className="pt-6 space-y-5">
            <p
              className="font-arabic text-right text-2xl sm:text-3xl text-[#0F241D] dark:text-[#F4F7F5]"
              dir="rtl"
              lang="ar"
            >
              {dailyAyat.arabic}
            </p>

            {(settings.language === 'both' || settings.language === 'urdu') && (
              <p
                className="font-urdu text-right text-lg sm:text-xl text-[#2D463D] dark:text-emerald-100/90"
                dir="rtl"
                lang="ur"
              >
                {dailyAyat.urdu}
              </p>
            )}

            {(settings.language === 'both' || settings.language === 'english') && (
              <p className="text-sm sm:text-base text-[#475D54] dark:text-[#9AB2A7] leading-relaxed">
                {dailyAyat.english}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#475D54] dark:text-[#9AB2A7]">
                Source: AlQuran Cloud · Sahih International & Fateh Muhammad Jalandhry
              </span>
              <button
                type="button"
                onClick={() => onOpenSurah(dailyAyat.surahNumber, dailyAyat.ayahNumberInSurah)}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
              >
                <span>Read in Surah {dailyAyat.surahEnglishName}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Quick Navigation Cards */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            Explore Misbah-e-Shahzadi
          </h2>
          <span className="text-xs text-[#475D54] dark:text-[#9AB2A7]">All sections</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {quickCards.map((card) => (
            <button
              key={card.tab}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="group min-h-[112px] text-left rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] hover:border-emerald-700/40 dark:hover:border-amber-400/40 p-5 transition-colors flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                  {card.icon}
                </div>
                <span
                  className="font-urdu text-sm text-emerald-800/80 dark:text-amber-300/80 hidden sm:inline"
                  dir="rtl"
                  lang="ur"
                >
                  {card.urduTitle}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#0F241D] dark:text-[#F4F7F5] group-hover:text-emerald-800 dark:group-hover:text-amber-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] mt-0.5 truncate">
                  {card.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
