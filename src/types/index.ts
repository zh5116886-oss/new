export type AppTab =
  | 'home'
  | 'quran'
  | 'audio'
  | 'tasbeeh'
  | 'duas'
  | 'hadith'
  | 'prayer'
  | 'profile';

export type LanguageMode = 'both' | 'urdu' | 'english';
export type ThemeMode = 'light' | 'dark';

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface AyahEntry {
  number: number; // global ayah number 1..6236
  numberInSurah: number;
  juz: number;
  page: number;
  arabic: string;
  urdu: string;
  english: string;
  surahNumber?: number;
  surahName?: string;
  surahEnglishName?: string;
}

export interface SurahDetail {
  surah: SurahSummary;
  ayahs: AyahEntry[];
}

export interface JuzDetail {
  juzNumber: number;
  ayahs: AyahEntry[];
}

export interface Reciter {
  id: string;
  name: string;
  arabicName: string;
  style: string;
}

export interface AudioAyah {
  number: number;
  numberInSurah: number;
  audio: string;
  text: string;
}

export interface BookmarkItem {
  id: string; // e.g. "2:255"
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumberInSurah: number;
  arabicSnippet: string;
  urduSnippet: string;
  englishSnippet: string;
  savedAt: string;
}

export interface ReadingProgress {
  lastSurahNumber: number;
  lastSurahName: string;
  lastSurahEnglishName: string;
  lastAyahNumber: number;
  updatedAt: string;
}

export interface DailyReadingStats {
  date: string; // YYYY-MM-DD
  versesRead: number;
}

export interface TasbeehPreset {
  id: string;
  title: string;
  arabic: string;
  urdu: string;
  english: string;
  target: number;
}

export interface TasbeehHistoryDay {
  date: string; // YYYY-MM-DD
  totalCount: number;
  breakdown: Record<string, number>;
}

export interface DuaItem {
  id: string;
  category: 'morning' | 'evening' | 'daily';
  title: string;
  arabic: string;
  urdu: string;
  english: string;
  reference: string;
  recommendedCount: number;
}

export interface HadithItem {
  hadithNumber: number;
  arabicNumber: number | string;
  arabic: string;
  urdu: string;
  english: string;
  bookName: string;
  sectionName: string;
}

export interface CityOption {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  defaultMethod: number;
}

export interface PrayerTimingsData {
  timings: {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };
  hijriDate: string;
  hijriMonthAr: string;
  hijriWeekdayAr: string;
  gregorianDate: string;
  timezone: string;
}

export interface UserSettings {
  userName: string;
  theme: ThemeMode;
  language: LanguageMode;
  arabicFontSize: number; // 24 to 40 px
  dailyVerseGoal: number; // default 20
  selectedCityId: string;
  customLocation: {
    name: string;
    latitude: number;
    longitude: number;
  } | null;
  calculationMethod: number;
}
