import React, { useEffect, useState, useCallback } from 'react';
import {
  Home,
  BookOpen,
  Headphones,
  Sparkles,
  User,
  Sun,
  Moon,
  ArrowLeft,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppTab,
  BookmarkItem,
  DailyReadingStats,
  ReadingProgress,
  TasbeehHistoryDay,
  UserSettings,
} from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { BrandLogo } from './components/BrandLogo';
import { HomeView } from './components/HomeView';
import { QuranView } from './components/QuranView';
import { AudioView } from './components/AudioView';
import { TasbeehView } from './components/TasbeehView';
import { DuasView } from './components/DuasView';
import { HadithView } from './components/HadithView';
import { PrayerView } from './components/PrayerView';
import { ProfileView } from './components/ProfileView';

const DEFAULT_SETTINGS: UserSettings = {
  userName: '',
  theme: 'light',
  language: 'both',
  arabicFontSize: 30,
  dailyVerseGoal: 20,
  selectedCityId: 'lahore',
  customLocation: null,
  calculationMethod: 1,
};

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [settings, setSettings] = useLocalStorage<UserSettings>(
    'misbah_settings_v1',
    DEFAULT_SETTINGS
  );
  const [bookmarks, setBookmarks] = useLocalStorage<BookmarkItem[]>('misbah_bookmarks_v1', []);
  const [readingProgress, setReadingProgress] = useLocalStorage<ReadingProgress | null>(
    'misbah_reading_progress_v1',
    null
  );

  const todayKey = getTodayKey();
  const [dailyStats, setDailyStats] = useLocalStorage<DailyReadingStats>('misbah_daily_stats_v1', {
    date: todayKey,
    versesRead: 0,
  });
  const [tasbeehHistory, setTasbeehHistory] = useLocalStorage<TasbeehHistoryDay[]>(
    'misbah_tasbeeh_history_v1',
    []
  );

  const [quranTarget, setQuranTarget] = useState<{
    surahNumber: number;
    ayahNumber?: number;
  } | null>(null);
  const [audioTarget, setAudioTarget] = useState<{
    surahNumber: number;
    ayahNumber?: number;
  } | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Reset daily verse counter automatically when date rolls over
  const effectiveDailyStats: DailyReadingStats =
    dailyStats.date === todayKey ? dailyStats : { date: todayKey, versesRead: 0 };

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings]
  );

  const handleToggleBookmark = useCallback(
    (item: BookmarkItem) => {
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.id === item.id);
        if (exists) {
          return prev.filter((b) => b.id !== item.id);
        }
        return [item, ...prev];
      });
    },
    [setBookmarks]
  );

  const handleRemoveBookmark = useCallback(
    (id: string) => {
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
    },
    [setBookmarks]
  );

  const handleLogVersesRead = useCallback(
    (count: number) => {
      setDailyStats((prev) => {
        const base = prev.date === todayKey ? prev.versesRead : 0;
        return { date: todayKey, versesRead: base + count };
      });
    },
    [setDailyStats, todayKey]
  );

  const handleRecordDhikr = useCallback(
    (presetId: string, amount: number) => {
      setTasbeehHistory((prev) => {
        const existingIdx = prev.findIndex((d) => d.date === todayKey);
        if (existingIdx === -1) {
          return [
            {
              date: todayKey,
              totalCount: amount,
              breakdown: { [presetId]: amount },
            },
            ...prev,
          ].slice(0, 30);
        }
        return prev.map((entry, idx) => {
          if (idx !== existingIdx) return entry;
          return {
            ...entry,
            totalCount: entry.totalCount + amount,
            breakdown: {
              ...entry.breakdown,
              [presetId]: (entry.breakdown[presetId] ?? 0) + amount,
            },
          };
        });
      });
    },
    [setTasbeehHistory, todayKey]
  );

  const handleOpenSurah = useCallback((surahNumber: number, ayahNumber?: number) => {
    setQuranTarget({ surahNumber, ayahNumber });
    setActiveTab('quran');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleListenSurah = useCallback((surahNumber: number, ayahNumber?: number) => {
    setAudioTarget({ surahNumber, ayahNumber });
    setActiveTab('audio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearAllData = useCallback(() => {
    setBookmarks([]);
    setReadingProgress(null);
    setDailyStats({ date: todayKey, versesRead: 0 });
    setTasbeehHistory([]);
    setSettings(DEFAULT_SETTINGS);
  }, [
    setBookmarks,
    setReadingProgress,
    setDailyStats,
    setTasbeehHistory,
    setSettings,
    todayKey,
  ]);

  const tasbeehTodayTotal =
    tasbeehHistory.find((d) => d.date === todayKey)?.totalCount ?? 0;

  const desktopNavItems: { id: AppTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'quran', label: 'Quran' },
    { id: 'audio', label: 'Audio' },
    { id: 'tasbeeh', label: 'Tasbeeh' },
    { id: 'duas', label: 'Duas' },
    { id: 'hadith', label: 'Hadith' },
    { id: 'prayer', label: 'Prayer' },
  ];

  const mobileBottomNav: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'quran', label: 'Quran', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'audio', label: 'Audio', icon: <Headphones className="w-5 h-5" /> },
    { id: 'tasbeeh', label: 'Tasbeeh', icon: <Sparkles className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  const isSecondaryMobileSection =
    activeTab === 'duas' || activeTab === 'hadith' || activeTab === 'prayer';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF9] dark:bg-[#07130F] text-[#0F241D] dark:text-[#F4F7F5]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-[#FAFBF9]/90 dark:bg-[#07130F]/90 backdrop-blur-md border-b border-[#E5ECE8] dark:border-[#1B382C]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Brand Zone */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isSecondaryMobileSection && (
              <button
                type="button"
                aria-label="Back to Home"
                onClick={() => handleNavigate('home')}
                className="md:hidden min-h-[40px] min-w-[40px] -ml-2 inline-flex items-center justify-center rounded-lg text-[#0F241D] dark:text-[#F4F7F5]"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
            >
              <BrandLogo className="w-7 h-7 md:w-9 md:h-9 shrink-0" />
              <span className="font-display text-lg md:text-xl font-bold tracking-tight text-[#0F241D] dark:text-[#F4F7F5] whitespace-nowrap">
                Misbah-e-Shahzadi
              </span>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {desktopNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-emerald-800 dark:border-amber-400 text-emerald-900 dark:text-amber-300 font-semibold'
                      : 'border-transparent text-[#475D54] dark:text-[#9AB2A7] hover:text-[#0F241D] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Zone */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label={
                settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              onClick={() =>
                handleUpdateSettings({
                  theme: settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-[#475D54] dark:text-amber-300 hover:border-emerald-700/40 transition-colors cursor-pointer"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className={`hidden md:inline-flex min-h-[40px] items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'profile'
                  ? 'bg-emerald-800 text-white dark:bg-amber-400 dark:text-emerald-950'
                  : 'bg-[#F1F7F4] dark:bg-[#0D1F18] border border-[#E5ECE8] dark:border-[#1B382C] text-[#0F241D] dark:text-[#F4F7F5] hover:border-emerald-700/40'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'home' && (
              <HomeView
                settings={settings}
                readingProgress={readingProgress}
                dailyStats={effectiveDailyStats}
                tasbeehTodayTotal={tasbeehTodayTotal}
                bookmarks={bookmarks}
                onNavigate={handleNavigate}
                onOpenSurah={handleOpenSurah}
                onToggleBookmark={handleToggleBookmark}
                onLogVersesRead={handleLogVersesRead}
              />
            )}

            {activeTab === 'quran' && (
              <QuranView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                readingProgress={readingProgress}
                onSetReadingProgress={setReadingProgress}
                onLogVersesRead={handleLogVersesRead}
                onListenSurah={handleListenSurah}
                targetNavigation={quranTarget}
                onClearTarget={() => setQuranTarget(null)}
              />
            )}

            {activeTab === 'audio' && (
              <AudioView
                settings={settings}
                initialAudioTarget={audioTarget}
                onClearAudioTarget={() => setAudioTarget(null)}
                onOpenSurah={handleOpenSurah}
                onLogVersesRead={handleLogVersesRead}
              />
            )}

            {activeTab === 'tasbeeh' && (
              <TasbeehView
                todayKey={todayKey}
                history={tasbeehHistory}
                onRecordDhikr={handleRecordDhikr}
              />
            )}

            {activeTab === 'duas' && <DuasView settings={settings} />}

            {activeTab === 'hadith' && <HadithView settings={settings} />}

            {activeTab === 'prayer' && (
              <PrayerView settings={settings} onUpdateSettings={handleUpdateSettings} />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                bookmarks={bookmarks}
                onRemoveBookmark={handleRemoveBookmark}
                onOpenSurah={handleOpenSurah}
                dailyStats={effectiveDailyStats}
                onClearAllData={handleClearAllData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-[#E5ECE8] dark:border-[#1B382C] py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#475D54] dark:text-[#9AB2A7]">
          <p>
            Misbah-e-Shahzadi (مصباحِ شہزادی) · Your Daily Connection with the Holy Quran.
          </p>
          <p>
            Verified data via AlQuran Cloud, Hadith API & AlAdhan · Saved locally in your browser
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation: Home | Quran | Audio | Tasbeeh | Profile */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAFBF9]/95 dark:bg-[#07130F]/95 backdrop-blur-md border-t border-[#E5ECE8] dark:border-[#1B382C] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {mobileBottomNav.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-emerald-800 dark:text-amber-300 font-semibold'
                    : 'text-[#475D54] dark:text-[#9AB2A7]'
                }`}
              >
                {item.icon}
                <span className="text-[11px] leading-none tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
