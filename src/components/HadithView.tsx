import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Search } from 'lucide-react';
import { HadithItem, UserSettings } from '../types';
import {
  fetchHadithSection,
  HADITH_BOOKS,
  HadithBookMeta,
} from '../services/hadithApi';

interface HadithViewProps {
  settings: UserSettings;
}

export const HadithView: React.FC<HadithViewProps> = ({ settings }) => {
  const [selectedBookId, setSelectedBookId] = useState<HadithBookMeta['id']>('bukhari');
  const activeBook = HADITH_BOOKS.find((b) => b.id === selectedBookId) ?? HADITH_BOOKS[0];

  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    activeBook.featuredSections[0].id
  );
  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleBookChange = (bookId: HadithBookMeta['id']) => {
    const nextBook = HADITH_BOOKS.find((b) => b.id === bookId) ?? HADITH_BOOKS[0];
    setSelectedBookId(bookId);
    setSelectedSectionId(nextBook.featuredSections[0].id);
    setSearchTerm('');
  };

  const loadHadiths = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHadithSection(selectedBookId, selectedSectionId);
      setHadiths(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the verified Hadith repository. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedBookId, selectedSectionId]);

  useEffect(() => {
    loadHadiths();
  }, [loadHadiths]);

  const filteredHadiths = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return hadiths;
    return hadiths.filter(
      (h) =>
        String(h.hadithNumber) === q ||
        h.english.toLowerCase().includes(q) ||
        h.urdu.includes(searchTerm.trim()) ||
        h.arabic.includes(searchTerm.trim())
    );
  }, [hadiths, searchTerm]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Verified Hadith Collections · Arabic, Urdu & English
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
          Authentic Hadith
        </h1>
      </div>

      {/* Book Collection Selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {HADITH_BOOKS.map((book) => {
          const active = book.id === selectedBookId;
          return (
            <button
              key={book.id}
              type="button"
              onClick={() => handleBookChange(book.id)}
              className={`min-h-[76px] rounded-2xl border p-4 text-left transition-colors cursor-pointer flex flex-col justify-between ${
                active
                  ? 'border-emerald-800 bg-emerald-800 text-white dark:border-amber-400/60 dark:bg-emerald-900'
                  : 'border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-[#0F241D] dark:text-[#F4F7F5] hover:border-emerald-700/40'
              }`}
            >
              <span
                className={`font-arabic text-lg text-right block ${
                  active ? 'text-amber-200' : 'text-emerald-800 dark:text-amber-300'
                }`}
                dir="rtl"
                lang="ar"
              >
                {book.arabicName}
              </span>
              <span className="text-sm font-semibold truncate">{book.name}</span>
            </button>
          );
        })}
      </div>

      {/* Chapter / Section Selector & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          aria-label="Select Hadith chapter"
          value={selectedSectionId}
          onChange={(e) => setSelectedSectionId(e.target.value)}
          className="sm:w-72 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-sm text-[#0F241D] dark:text-[#F4F7F5] focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
        >
          {activeBook.featuredSections.map((sec) => (
            <option key={sec.id} value={sec.id}>
              Book {sec.id}: {sec.title}
            </option>
          ))}
        </select>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#475D54] dark:text-[#9AB2A7] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search within ${activeBook.name}...`}
            aria-label="Search Hadith"
            className="w-full min-h-[44px] pl-11 pr-4 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-sm text-[#0F241D] dark:text-[#F4F7F5] placeholder:text-[#475D54]/60 dark:placeholder:text-[#9AB2A7]/60 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 space-y-3"
            >
              <div className="h-4 bg-emerald-100/70 dark:bg-emerald-950/70 rounded w-1/3" />
              <div className="h-7 bg-emerald-100/60 dark:bg-emerald-950/60 rounded w-5/6 ml-auto" />
              <div className="h-5 bg-emerald-100/40 dark:bg-emerald-950/40 rounded w-3/4 ml-auto" />
              <div className="h-4 bg-emerald-100/40 dark:bg-emerald-950/40 rounded w-4/5" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#0D1F18] p-8 text-center space-y-4">
          <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
          <button
            type="button"
            onClick={loadHadiths}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-medium hover:bg-emerald-700 cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      )}

      {/* Hadith List */}
      {!loading && !error && (
        <div className="space-y-4">
          {filteredHadiths.length === 0 ? (
            <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-8 text-center text-sm text-[#475D54] dark:text-[#9AB2A7]">
              No Hadith matched your filter in this chapter.
            </div>
          ) : (
            filteredHadiths.slice(0, 40).map((item) => (
              <article
                key={item.hadithNumber}
                className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-5 sm:p-7 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5ECE8] dark:border-[#1B382C]">
                  <span className="text-xs font-semibold text-emerald-800 dark:text-amber-300 tabular-nums">
                    {activeBook.name} · Hadith {item.hadithNumber}
                  </span>
                  <span className="text-xs text-[#475D54] dark:text-[#9AB2A7]">
                    {item.sectionName} · {activeBook.compiler}
                  </span>
                </div>

                <p
                  className="font-arabic text-right text-xl sm:text-2xl leading-loose text-[#0F241D] dark:text-[#F4F7F5]"
                  dir="rtl"
                  lang="ar"
                >
                  {item.arabic}
                </p>

                {item.urdu && (settings.language === 'both' || settings.language === 'urdu') && (
                  <p
                    className="font-urdu text-right text-base sm:text-lg text-[#2D463D] dark:text-emerald-100/90"
                    dir="rtl"
                    lang="ur"
                  >
                    {item.urdu}
                  </p>
                )}

                {item.english &&
                  (settings.language === 'both' || settings.language === 'english') && (
                    <p className="text-sm sm:text-base text-[#475D54] dark:text-[#9AB2A7] leading-relaxed">
                      {item.english}
                    </p>
                  )}
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
};
