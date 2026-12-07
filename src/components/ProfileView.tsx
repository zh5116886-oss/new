import React, { useState } from 'react';
import { Sun, Moon, Trash2, ArrowRight, Bookmark } from 'lucide-react';
import {
  BookmarkItem,
  DailyReadingStats,
  LanguageMode,
  UserSettings,
} from '../types';

interface ProfileViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  bookmarks: BookmarkItem[];
  onRemoveBookmark: (id: string) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  dailyStats: DailyReadingStats;
  onClearAllData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  settings,
  onUpdateSettings,
  bookmarks,
  onRemoveBookmark,
  onOpenSurah,
  dailyStats,
  onClearAllData,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Preferences, Goals & Saved Bookmarks
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
          Profile & Settings
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile & Display Settings */}
        <section className="lg:col-span-6 rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            Personal Preferences
          </h2>

          {/* User Name */}
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
              Display Name
            </span>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value })}
              placeholder="Enter your name (optional)"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-[#FAFBF9] dark:bg-[#07130F] text-sm text-[#0F241D] dark:text-[#F4F7F5] focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
            />
          </label>

          {/* Light & Dark Mode */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7] block">
              Appearance Mode
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  settings.theme === 'light'
                    ? 'border-emerald-800 bg-emerald-800 text-white'
                    : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7]'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Mode</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'border-amber-400/50 bg-emerald-900 text-amber-200'
                    : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7]'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Mode</span>
              </button>
            </div>
          </div>

          {/* Language Settings */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7] block">
              Translation Language
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'both', label: 'Urdu & English' },
                  { id: 'urdu', label: 'Urdu Only' },
                  { id: 'english', label: 'English Only' },
                ] as { id: LanguageMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ language: opt.id })}
                  className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    settings.language === opt.id
                      ? 'border-emerald-800 bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Arabic Font Size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#475D54] dark:text-[#9AB2A7]">
                Arabic Script Size
              </span>
              <span className="font-semibold tabular-nums text-[#0F241D] dark:text-[#F4F7F5]">
                {settings.arabicFontSize}px
              </span>
            </div>
            <input
              type="range"
              min={22}
              max={42}
              step={2}
              value={settings.arabicFontSize}
              onChange={(e) => onUpdateSettings({ arabicFontSize: Number(e.target.value) })}
              aria-label="Arabic script font size"
              className="w-full accent-emerald-700 dark:accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Daily Reading Goal */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#475D54] dark:text-[#9AB2A7]">
                Daily Reading Goal
              </span>
              <span className="font-semibold tabular-nums text-emerald-800 dark:text-amber-300">
                {dailyStats.versesRead} / {settings.dailyVerseGoal} Verses today
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[10, 20, 30, 50, 100].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => onUpdateSettings({ dailyVerseGoal: goal })}
                  className={`min-h-[40px] rounded-xl border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    settings.dailyVerseGoal === goal
                      ? 'border-emerald-800 bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7]'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Local Data */}
          <div className="pt-4 border-t border-[#E5ECE8] dark:border-[#1B382C]">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] inline-flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset local bookmarks, Tasbeeh history & preferences</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-[#475D54] dark:text-[#9AB2A7]">
                  Are you sure you want to clear all saved local data?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-medium cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Saved Reading Bookmarks */}
        <section className="lg:col-span-6 rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
              Reading Bookmarks
            </h2>
            <span className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
              {bookmarks.length} saved
            </span>
          </div>

          {bookmarks.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Bookmark className="w-7 h-7 mx-auto text-emerald-700/40 dark:text-amber-300/40" />
              <p className="text-sm font-medium text-[#0F241D] dark:text-[#F4F7F5]">
                No bookmarked verses yet
              </p>
              <p className="text-xs text-[#475D54] dark:text-[#9AB2A7]">
                Tap the bookmark icon on any Ayah while reading the Holy Quran to save it here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5ECE8] dark:divide-[#1B382C]">
              {bookmarks.map((bm) => (
                <div key={bm.id} className="py-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenSurah(bm.surahNumber, bm.ayahNumberInSurah)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 dark:text-amber-300 hover:underline cursor-pointer"
                    >
                      <span>
                        Surah {bm.surahEnglishName} · Ayah {bm.ayahNumberInSurah}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove bookmark ${bm.id}`}
                      onClick={() => onRemoveBookmark(bm.id)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#475D54] dark:text-[#9AB2A7] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p
                    className="font-arabic text-right text-xl text-[#0F241D] dark:text-[#F4F7F5]"
                    dir="rtl"
                    lang="ar"
                  >
                    {bm.arabicSnippet}
                  </p>
                  {bm.urduSnippet && (settings.language === 'both' || settings.language === 'urdu') && (
                    <p
                      className="font-urdu text-right text-sm text-[#2D463D] dark:text-emerald-100/85"
                      dir="rtl"
                      lang="ur"
                    >
                      {bm.urduSnippet}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
