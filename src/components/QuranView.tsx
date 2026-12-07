import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Search,
  ArrowLeft,
  Bookmark,
  Check,
  Headphones,
  BookOpen,
  Minus,
  Plus,
} from 'lucide-react';
import {
  BookmarkItem,
  JuzDetail,
  LanguageMode,
  ReadingProgress,
  SurahDetail,
  SurahSummary,
  UserSettings,
} from '../types';
import {
  fetchAllSurahs,
  fetchJuzDetail,
  fetchSurahDetail,
  JUZ_LIST,
} from '../services/quranApi';
import { RubElHizbMark } from './BrandLogo';

interface QuranViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  bookmarks: BookmarkItem[];
  onToggleBookmark: (item: BookmarkItem) => void;
  readingProgress: ReadingProgress | null;
  onSetReadingProgress: (progress: ReadingProgress) => void;
  onLogVersesRead: (count: number) => void;
  onListenSurah: (surahNumber: number, ayahNumber?: number) => void;
  targetNavigation: { surahNumber: number; ayahNumber?: number } | null;
  onClearTarget: () => void;
}

export const QuranView: React.FC<QuranViewProps> = ({
  settings,
  onUpdateSettings,
  bookmarks,
  onToggleBookmark,
  readingProgress,
  onSetReadingProgress,
  onLogVersesRead,
  onListenSurah,
  targetNavigation,
  onClearTarget,
}) => {
  const [browseMode, setBrowseMode] = useState<'surahs' | 'juz'>('surahs');
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [surahsError, setSurahsError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');

  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [selectedJuz, setSelectedJuz] = useState<JuzDetail | null>(null);
  const [loadingReader, setLoadingReader] = useState(false);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);

  const loadSurahList = useCallback(async () => {
    setLoadingSurahs(true);
    setSurahsError(null);
    try {
      const list = await fetchAllSurahs();
      setSurahs(list);
    } catch (err) {
      setSurahsError(
        err instanceof Error ? err.message : 'Unable to fetch Surah index from Quran API.'
      );
    } finally {
      setLoadingSurahs(false);
    }
  }, []);

  useEffect(() => {
    loadSurahList();
  }, [loadSurahList]);

  const openSurahReader = useCallback(async (surahNumber: number, ayahNumber?: number) => {
    setSelectedJuz(null);
    setLoadingReader(true);
    setReaderError(null);
    setHighlightedAyah(ayahNumber ?? null);
    try {
      const detail = await fetchSurahDetail(surahNumber);
      setSelectedSurah(detail);
      if (ayahNumber) {
        window.setTimeout(() => {
          const el = document.getElementById(`ayah-${surahNumber}-${ayahNumber}`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setReaderError(
        err instanceof Error ? err.message : `Unable to load Surah ${surahNumber}.`
      );
    } finally {
      setLoadingReader(false);
    }
  }, []);

  const openJuzReader = useCallback(async (juzNumber: number) => {
    setSelectedSurah(null);
    setLoadingReader(true);
    setReaderError(null);
    setHighlightedAyah(null);
    try {
      const detail = await fetchJuzDetail(juzNumber);
      setSelectedJuz(detail);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setReaderError(
        err instanceof Error ? err.message : `Unable to load Juz ${juzNumber}.`
      );
    } finally {
      setLoadingReader(false);
    }
  }, []);

  useEffect(() => {
    if (targetNavigation) {
      openSurahReader(targetNavigation.surahNumber, targetNavigation.ayahNumber);
      onClearTarget();
    }
  }, [targetNavigation, openSurahReader, onClearTarget]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return surahs.filter((s) => {
      if (revelationFilter !== 'all' && s.revelationType !== revelationFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(searchQuery.trim())
      );
    });
  }, [surahs, searchQuery, revelationFilter]);

  const isBookmarked = (surahNum: number, ayahInSurah: number) =>
    bookmarks.some((b) => b.id === `${surahNum}:${ayahInSurah}`);

  const handleMarkLastRead = (
    surahNumber: number,
    surahName: string,
    surahEnglishName: string,
    ayahNumber: number
  ) => {
    onSetReadingProgress({
      lastSurahNumber: surahNumber,
      lastSurahName: surahName,
      lastSurahEnglishName: surahEnglishName,
      lastAyahNumber: ayahNumber,
      updatedAt: new Date().toISOString(),
    });
    onLogVersesRead(1);
  };

  // READER VIEW (SURAH OR JUZ)
  if (selectedSurah || selectedJuz || loadingReader || readerError) {
    const activeTitle = selectedSurah
      ? `${selectedSurah.surah.number}. ${selectedSurah.surah.englishName}`
      : selectedJuz
      ? `Juz ${selectedJuz.juzNumber}`
      : 'Loading Quran...';

    const activeArabicTitle = selectedSurah
      ? selectedSurah.surah.name
      : selectedJuz
      ? JUZ_LIST[selectedJuz.juzNumber - 1]?.arabicName
      : '';

    const activeAyahs = selectedSurah?.ayahs ?? selectedJuz?.ayahs ?? [];

    return (
      <div className="space-y-6">
        {/* Reader Toolbar */}
        <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedSurah(null);
                setSelectedJuz(null);
                setReaderError(null);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-sm font-medium text-[#0F241D] dark:text-[#F4F7F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All {browseMode === 'juz' ? 'Juz' : 'Surahs'}</span>
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
                {activeTitle}
              </h1>
              {selectedSurah && (
                <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                  {selectedSurah.surah.englishNameTranslation} · {selectedSurah.surah.revelationType}{' '}
                  · {selectedSurah.surah.numberOfAyahs} Verses
                </p>
              )}
              {selectedJuz && (
                <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                  {JUZ_LIST[selectedJuz.juzNumber - 1]?.englishName} · {selectedJuz.ayahs.length}{' '}
                  Verses
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F1F7F4] dark:bg-emerald-950/70">
              {(['both', 'urdu', 'english'] as LanguageMode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ language: lang })}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    settings.language === lang
                      ? 'bg-white dark:bg-[#0D1F18] text-emerald-900 dark:text-amber-300 shadow-sm'
                      : 'text-[#475D54] dark:text-[#9AB2A7] hover:text-[#0F241D] dark:hover:text-white'
                  }`}
                >
                  {lang === 'both' ? 'Urdu & Eng' : lang === 'urdu' ? 'Urdu' : 'English'}
                </button>
              ))}
            </div>

            {/* Arabic Font Size */}
            <div className="flex items-center gap-1 border border-[#E5ECE8] dark:border-[#1B382C] rounded-xl px-1.5 py-1">
              <button
                type="button"
                aria-label="Decrease Arabic font size"
                onClick={() =>
                  onUpdateSettings({
                    arabicFontSize: Math.max(22, settings.arabicFontSize - 2),
                  })
                }
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-medium tabular-nums px-1.5">
                {settings.arabicFontSize}px
              </span>
              <button
                type="button"
                aria-label="Increase Arabic font size"
                onClick={() =>
                  onUpdateSettings({
                    arabicFontSize: Math.min(42, settings.arabicFontSize + 2),
                  })
                }
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {selectedSurah && (
              <button
                type="button"
                onClick={() => onListenSurah(selectedSurah.surah.number, 1)}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Headphones className="w-4 h-4" />
                <span>Listen Surah</span>
              </button>
            )}
          </div>
        </div>

        {/* Loading Reader */}
        {loadingReader && (
          <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-8 space-y-6 animate-pulse">
            <div className="h-8 bg-emerald-100/70 dark:bg-emerald-950/70 rounded-lg w-1/2 mx-auto" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3 pt-4 border-t border-[#E5ECE8] dark:border-[#1B382C]">
                <div className="h-8 bg-emerald-100/60 dark:bg-emerald-950/60 rounded-lg w-3/4 ml-auto" />
                <div className="h-5 bg-emerald-100/40 dark:bg-emerald-950/40 rounded-lg w-2/3 ml-auto" />
                <div className="h-4 bg-emerald-100/40 dark:bg-emerald-950/40 rounded-lg w-5/6" />
              </div>
            ))}
          </div>
        )}

        {/* Error Reader */}
        {!loadingReader && readerError && (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#0D1F18] p-8 text-center space-y-4">
            <p className="text-sm text-rose-700 dark:text-rose-300">{readerError}</p>
            <button
              type="button"
              onClick={() => {
                if (selectedSurah) openSurahReader(selectedSurah.surah.number);
                else if (selectedJuz) openJuzReader(selectedJuz.juzNumber);
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-medium hover:bg-emerald-700 cursor-pointer"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Surah Header & Bismillah */}
        {!loadingReader && !readerError && (selectedSurah || selectedJuz) && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-gradient-to-b from-[#F1F7F4] to-white dark:from-[#0E241C] dark:to-[#0D1F18] p-6 text-center space-y-2">
              <p
                className="font-arabic text-3xl sm:text-4xl text-emerald-900 dark:text-amber-300"
                dir="rtl"
                lang="ar"
              >
                {activeArabicTitle}
              </p>
              {selectedSurah && selectedSurah.surah.number !== 9 && selectedSurah.surah.number !== 1 && (
                <p
                  className="font-arabic text-2xl sm:text-3xl text-[#0F241D] dark:text-[#F4F7F5] pt-2"
                  dir="rtl"
                  lang="ar"
                >
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              )}
              {selectedSurah && selectedSurah.surah.number === 9 && (
                <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] pt-1">
                  Surah At-Tawbah begins directly without Bismillah.
                </p>
              )}
            </div>

            {/* Ayahs List */}
            <div className="space-y-4">
              {activeAyahs.map((ayah, idx) => {
                const sNum = ayah.surahNumber ?? selectedSurah?.surah.number ?? 1;
                const sName = ayah.surahName ?? selectedSurah?.surah.name ?? '';
                const sEng = ayah.surahEnglishName ?? selectedSurah?.surah.englishName ?? '';
                const prevAyah = idx > 0 ? activeAyahs[idx - 1] : null;
                const showJuzSurahBanner =
                  Boolean(selectedJuz) && (!prevAyah || prevAyah.surahNumber !== sNum);

                const bookmarked = isBookmarked(sNum, ayah.numberInSurah);
                const isLastRead =
                  readingProgress?.lastSurahNumber === sNum &&
                  readingProgress?.lastAyahNumber === ayah.numberInSurah;
                const isHighlighted = highlightedAyah === ayah.numberInSurah;

                return (
                  <React.Fragment key={`${sNum}:${ayah.numberInSurah}`}>
                    {showJuzSurahBanner && (
                      <div className="rounded-2xl border border-emerald-700/20 dark:border-amber-400/25 bg-[#F1F7F4] dark:bg-[#0E241C] px-5 py-4 text-center space-y-1">
                        <p className="font-arabic text-2xl text-emerald-900 dark:text-amber-300" dir="rtl" lang="ar">
                          {sName}
                        </p>
                        <p className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
                          Surah {sNum} · {sEng}
                        </p>
                      </div>
                    )}

                    <article
                      id={`ayah-${sNum}-${ayah.numberInSurah}`}
                      className={`rounded-2xl border bg-white dark:bg-[#0D1F18] p-5 sm:p-7 space-y-5 transition-colors ${
                        isHighlighted || isLastRead
                          ? 'border-emerald-700/50 dark:border-amber-400/50 ring-1 ring-emerald-700/20 dark:ring-amber-400/20'
                          : 'border-[#E5ECE8] dark:border-[#1B382C]'
                      }`}
                    >
                      {/* Ayah Top Action Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5ECE8] dark:border-[#1B382C]">
                        <div className="flex items-center gap-3">
                          <RubElHizbMark number={ayah.numberInSurah} className="w-9 h-9" />
                          <span className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                            {sEng} {sNum}:{ayah.numberInSurah} · Juz {ayah.juz} · Page {ayah.page}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onListenSurah(sNum, ayah.numberInSurah)}
                            title="Play from this Ayah"
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-[#475D54] dark:text-[#9AB2A7] hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                          >
                            <Headphones className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleMarkLastRead(sNum, sName, sEng, ayah.numberInSurah)
                            }
                            className={`min-h-[40px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                              isLastRead
                                ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                                : 'border border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7] hover:text-emerald-800 dark:hover:text-emerald-300'
                            }`}
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{isLastRead ? 'Reading Here' : 'Mark Read'}</span>
                          </button>
                          <button
                            type="button"
                            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark verse'}
                            onClick={() =>
                              onToggleBookmark({
                                id: `${sNum}:${ayah.numberInSurah}`,
                                surahNumber: sNum,
                                surahName: sName,
                                surahEnglishName: sEng,
                                ayahNumberInSurah: ayah.numberInSurah,
                                arabicSnippet: ayah.arabic,
                                urduSnippet: ayah.urdu,
                                englishSnippet: ayah.english,
                                savedAt: new Date().toISOString(),
                              })
                            }
                            className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              bookmarked
                                ? 'border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7] hover:text-emerald-800 dark:hover:text-emerald-300'
                            }`}
                          >
                            {bookmarked ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Arabic Verse */}
                      <p
                        className="font-arabic text-right text-[#0F241D] dark:text-[#F4F7F5]"
                        style={{ fontSize: `${settings.arabicFontSize}px` }}
                        dir="rtl"
                        lang="ar"
                      >
                        {ayah.arabic}
                      </p>

                      {/* Urdu Translation */}
                      {(settings.language === 'both' || settings.language === 'urdu') && (
                        <p
                          className="font-urdu text-right text-lg sm:text-xl text-[#2D463D] dark:text-emerald-100/90"
                          dir="rtl"
                          lang="ur"
                        >
                          {ayah.urdu}
                        </p>
                      )}

                      {/* English Translation */}
                      {(settings.language === 'both' || settings.language === 'english') && (
                        <p className="text-sm sm:text-base text-[#475D54] dark:text-[#9AB2A7] leading-relaxed">
                          {ayah.english}
                        </p>
                      )}
                    </article>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // SURAH & JUZ DIRECTORY VIEW
  return (
    <div className="space-y-6">
      {/* Header + Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Al-Quran Al-Kareem · Arabic, Urdu & English
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            The Holy Quran
          </h1>
        </div>

        {/* Mode Toggle: 114 Surahs | 30 Juz */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F7F4] dark:bg-[#0D1F18] border border-[#E5ECE8] dark:border-[#1B382C] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setBrowseMode('surahs')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              browseMode === 'surahs'
                ? 'bg-white dark:bg-emerald-800 text-emerald-900 dark:text-white shadow-sm'
                : 'text-[#475D54] dark:text-[#9AB2A7]'
            }`}
          >
            114 Surahs
          </button>
          <button
            type="button"
            onClick={() => setBrowseMode('juz')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              browseMode === 'juz'
                ? 'bg-white dark:bg-emerald-800 text-emerald-900 dark:text-white shadow-sm'
                : 'text-[#475D54] dark:text-[#9AB2A7]'
            }`}
          >
            30 Juz
          </button>
        </div>
      </div>

      {/* Continue Reading Banner if exists */}
      {readingProgress && (
        <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-[#F1F7F4] dark:bg-[#0D1F18] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-[#475D54] dark:text-[#9AB2A7]">Last Read: </span>
            <span className="font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
              {readingProgress.lastSurahEnglishName} · Ayah {readingProgress.lastAyahNumber}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              openSurahReader(readingProgress.lastSurahNumber, readingProgress.lastAyahNumber)
            }
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 dark:bg-emerald-600 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Continue Reading
          </button>
        </div>
      )}

      {browseMode === 'surahs' && (
        <>
          {/* Search & Revelation Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#475D54] dark:text-[#9AB2A7] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Surah by name, meaning, or number (e.g. Yasin, 36)..."
                aria-label="Search Surahs"
                className="w-full min-h-[44px] pl-11 pr-4 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-sm text-[#0F241D] dark:text-[#F4F7F5] placeholder:text-[#475D54]/60 dark:placeholder:text-[#9AB2A7]/60 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1F18] border border-[#E5ECE8] dark:border-[#1B382C] self-start">
              {(['all', 'Meccan', 'Medinan'] as const).map((rev) => (
                <button
                  key={rev}
                  type="button"
                  onClick={() => setRevelationFilter(rev)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    revelationFilter === rev
                      ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'text-[#475D54] dark:text-[#9AB2A7] hover:text-[#0F241D] dark:hover:text-white'
                  }`}
                >
                  {rev === 'all' ? 'All 114' : rev}
                </button>
              ))}
            </div>
          </div>

          {/* Surahs Loading / Error / Grid */}
          {loadingSurahs && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18]"
                />
              ))}
            </div>
          )}

          {!loadingSurahs && surahsError && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#0D1F18] p-8 text-center space-y-4">
              <p className="text-sm text-rose-700 dark:text-rose-300">{surahsError}</p>
              <button
                type="button"
                onClick={loadSurahList}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-medium hover:bg-emerald-700 cursor-pointer"
              >
                Retry Connection
              </button>
            </div>
          )}

          {!loadingSurahs && !surahsError && filteredSurahs.length === 0 && (
            <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-8 text-center space-y-2">
              <p className="text-sm font-medium text-[#0F241D] dark:text-[#F4F7F5]">
                No Surahs matched "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRevelationFilter('all');
                }}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}

          {!loadingSurahs && !surahsError && filteredSurahs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSurahs.map((surah) => (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => openSurahReader(surah.number)}
                  className="group min-h-[88px] text-left rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] hover:border-emerald-700/50 dark:hover:border-amber-400/40 p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <RubElHizbMark number={surah.number} className="w-10 h-10" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base text-[#0F241D] dark:text-[#F4F7F5] group-hover:text-emerald-800 dark:group-hover:text-amber-300 truncate transition-colors">
                        {surah.englishName}
                      </h3>
                      <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] truncate">
                        {surah.englishNameTranslation} · {surah.numberOfAyahs} Verses
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className="font-arabic text-xl text-emerald-900 dark:text-amber-300 block"
                      dir="rtl"
                      lang="ar"
                    >
                      {surah.name}
                    </span>
                    <span className="text-[11px] text-[#475D54] dark:text-[#9AB2A7]">
                      {surah.revelationType}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {browseMode === 'juz' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {JUZ_LIST.map((juz) => (
            <button
              key={juz.number}
              type="button"
              onClick={() => openJuzReader(juz.number)}
              className="group min-h-[88px] text-left rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] hover:border-emerald-700/50 dark:hover:border-amber-400/40 p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <RubElHizbMark number={juz.number} className="w-10 h-10" />
                <div className="min-w-0">
                  <h3 className="font-semibold text-base text-[#0F241D] dark:text-[#F4F7F5] group-hover:text-emerald-800 dark:group-hover:text-amber-300 truncate transition-colors">
                    Juz {juz.number} · {juz.englishName}
                  </h3>
                  <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] truncate">
                    Starts at {juz.startRef}
                  </p>
                </div>
              </div>
              <span
                className="font-arabic text-xl text-emerald-900 dark:text-amber-300 shrink-0"
                dir="rtl"
                lang="ar"
              >
                {juz.arabicName}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
