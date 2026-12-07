import {
  AyahEntry,
  AudioAyah,
  JuzDetail,
  Reciter,
  SurahDetail,
  SurahSummary,
} from '../types';

const ALQURAN_BASE = 'https://api.alquran.cloud/v1';
const BISMILLAH_PREFIX = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';

export const RECITERS: Reciter[] = [
  {
    id: 'ar.alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري بن راشد العفاسي',
    style: 'Murattal',
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'Abdul Basit Abdus Samad',
    arabicName: 'عبد الباسط عبد الصمد',
    style: 'Murattal',
  },
  {
    id: 'ar.husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    style: 'Murattal',
  },
  {
    id: 'ar.minshawi',
    name: 'Mohamed Siddiq El-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    style: 'Murattal',
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'Maher Al Muaiqly',
    arabicName: 'ماهر المعيقلي',
    style: 'Murattal',
  },
];

export const DAILY_AYAT_REFERENCES = [
  '2:255',
  '94:5',
  '2:286',
  '13:28',
  '3:139',
  '39:53',
  '2:152',
  '65:3',
  '55:13',
  '29:69',
  '16:97',
  '24:35',
  '1:5',
  '40:60',
];

export const JUZ_LIST: { number: number; arabicName: string; englishName: string; startRef: string }[] = [
  { number: 1, arabicName: 'الم', englishName: 'Alif Lam Meem', startRef: 'Al-Fatiha 1' },
  { number: 2, arabicName: 'سَيَقُولُ', englishName: 'Sayaqool', startRef: 'Al-Baqarah 142' },
  { number: 3, arabicName: 'تِلْكَ الرُّسُلُ', englishName: 'Tilkal Rusul', startRef: 'Al-Baqarah 253' },
  { number: 4, arabicName: 'لَنْ تَنَالُوا', englishName: 'Lan Tana Loo', startRef: 'Aal-i-Imran 93' },
  { number: 5, arabicName: 'وَالْمُحْصَنَاتُ', englishName: 'Wal Muhsanat', startRef: 'An-Nisa 24' },
  { number: 6, arabicName: 'لَا يُحِبُّ اللَّهُ', englishName: 'La Yuhibbullah', startRef: 'An-Nisa 148' },
  { number: 7, arabicName: 'وَإِذَا سَمِعُوا', englishName: 'Wa Iza Samiu', startRef: 'Al-Maidah 82' },
  { number: 8, arabicName: 'وَلَوْ أَنَّنَا', englishName: 'Wa Lau Annana', startRef: 'Al-Anam 111' },
  { number: 9, arabicName: 'قَالَ الْمَلَأُ', englishName: 'Qalal Malao', startRef: 'Al-Araf 88' },
  { number: 10, arabicName: 'وَاعْلَمُوا', englishName: 'Wa Alamoo', startRef: 'Al-Anfal 41' },
  { number: 11, arabicName: 'يَعْتَذِرُونَ', englishName: 'Yatazeroon', startRef: 'At-Tawbah 93' },
  { number: 12, arabicName: 'وَمَا مِنْ دَابَّةٍ', englishName: 'Wa Mamin Dabbah', startRef: 'Hud 6' },
  { number: 13, arabicName: 'وَمَا أُبَرِّئُ', englishName: 'Wa Ma Ubarrio', startRef: 'Yusuf 53' },
  { number: 14, arabicName: 'رُبَمَا', englishName: 'Rubama', startRef: 'Al-Hijr 1' },
  { number: 15, arabicName: 'سُبْحَانَ الَّذِي', englishName: 'Subhanallazi', startRef: 'Al-Isra 1' },
  { number: 16, arabicName: 'قَالَ أَلَمْ', englishName: 'Qal Alam', startRef: 'Al-Kahf 75' },
  { number: 17, arabicName: 'اقْتَرَبَ', englishName: 'Iqtaraba', startRef: 'Al-Anbiya 1' },
  { number: 18, arabicName: 'قَدْ أَفْلَحَ', englishName: 'Qad Aflaha', startRef: 'Al-Muminun 1' },
  { number: 19, arabicName: 'وَقَالَ الَّذِينَ', englishName: 'Wa Qalallazina', startRef: 'Al-Furqan 21' },
  { number: 20, arabicName: 'أَمَّنْ خَلَقَ', englishName: 'Amman Khalaqa', startRef: 'An-Naml 56' },
  { number: 21, arabicName: 'اتْلُ مَا أُوحِيَ', englishName: 'Utlu Ma Oohi', startRef: 'Al-Ankabut 46' },
  { number: 22, arabicName: 'وَمَنْ يَقْنُتْ', englishName: 'Wa Manyaqnut', startRef: 'Al-Ahzab 31' },
  { number: 23, arabicName: 'وَمَا لِيَ', englishName: 'Wa Mali', startRef: 'Ya-Sin 28' },
  { number: 24, arabicName: 'فَمَنْ أَظْلَمُ', englishName: 'Faman Azlam', startRef: 'Az-Zumar 32' },
  { number: 25, arabicName: 'إِلَيْهِ يُرَدُّ', englishName: 'Ilaihi Yuraddu', startRef: 'Fussilat 47' },
  { number: 26, arabicName: 'حم', englishName: 'Ha Meem', startRef: 'Al-Ahqaf 1' },
  { number: 27, arabicName: 'قَالَ فَمَا خَطْبُكُمْ', englishName: 'Qala Fama Khatbukum', startRef: 'Adh-Dhariyat 31' },
  { number: 28, arabicName: 'قَدْ سَمِعَ اللَّهُ', englishName: 'Qad Sami Allah', startRef: 'Al-Mujadila 1' },
  { number: 29, arabicName: 'تَبَارَكَ الَّذِي', englishName: 'Tabarakallazi', startRef: 'Al-Mulk 1' },
  { number: 30, arabicName: 'عَمَّ', englishName: 'Amma Yatasaaloon', startRef: 'An-Naba 1' },
];

const memoryCache = new Map<string, unknown>();

async function fetchWithTimeout(url: string, timeoutMs = 12000): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return response;
  } finally {
    window.clearTimeout(id);
  }
}

export async function fetchAllSurahs(): Promise<SurahSummary[]> {
  const cacheKey = 'misbah_surahs_v1';
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey) as SurahSummary[];
  }
  try {
    const local = window.localStorage.getItem(cacheKey);
    if (local) {
      const parsed = JSON.parse(local) as SurahSummary[];
      if (Array.isArray(parsed) && parsed.length === 114) {
        memoryCache.set(cacheKey, parsed);
        return parsed;
      }
    }
  } catch {
    // Ignore cache read failure
  }

  const res = await fetchWithTimeout(`${ALQURAN_BASE}/surah`);
  if (!res.ok) {
    throw new Error('Unable to load the list of Surahs from the Quran API.');
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error('Unexpected response while loading Surahs.');
  }

  const surahs: SurahSummary[] = json.data.map((s: Record<string, unknown>) => ({
    number: Number(s.number),
    name: String(s.name),
    englishName: String(s.englishName),
    englishNameTranslation: String(s.englishNameTranslation),
    numberOfAyahs: Number(s.numberOfAyahs),
    revelationType: s.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
  }));

  memoryCache.set(cacheKey, surahs);
  try {
    window.localStorage.setItem(cacheKey, JSON.stringify(surahs));
  } catch {
    // Ignore cache write error
  }
  return surahs;
}

function stripLeadingBismillah(text: string, surahNumber: number, ayahInSurah: number): string {
  if (surahNumber !== 1 && surahNumber !== 9 && ayahInSurah === 1 && text.startsWith(BISMILLAH_PREFIX)) {
    return text.slice(BISMILLAH_PREFIX.length).trim();
  }
  return text;
}

export async function fetchSurahDetail(surahNumber: number): Promise<SurahDetail> {
  const cacheKey = `surah_detail_${surahNumber}`;
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey) as SurahDetail;
  }

  const res = await fetchWithTimeout(
    `${ALQURAN_BASE}/surah/${surahNumber}/editions/quran-uthmani,ur.jalandhry,en.sahih`
  );
  if (!res.ok) {
    throw new Error(`Unable to fetch Surah ${surahNumber} from the Quran API.`);
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 3) {
    throw new Error('Incomplete Surah edition data received from the Quran API.');
  }

  const [arabicEdition, urduEdition, englishEdition] = json.data;
  const surah: SurahSummary = {
    number: Number(arabicEdition.number),
    name: String(arabicEdition.name),
    englishName: String(arabicEdition.englishName),
    englishNameTranslation: String(arabicEdition.englishNameTranslation),
    numberOfAyahs: Number(arabicEdition.numberOfAyahs),
    revelationType: arabicEdition.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
  };

  const ayahs: AyahEntry[] = arabicEdition.ayahs.map((a: Record<string, unknown>, idx: number) => {
    const numberInSurah = Number(a.numberInSurah);
    return {
      number: Number(a.number),
      numberInSurah,
      juz: Number(a.juz),
      page: Number(a.page),
      arabic: stripLeadingBismillah(String(a.text), surah.number, numberInSurah),
      urdu: String(urduEdition.ayahs[idx]?.text ?? ''),
      english: String(englishEdition.ayahs[idx]?.text ?? ''),
      surahNumber: surah.number,
      surahName: surah.name,
      surahEnglishName: surah.englishName,
    };
  });

  const result = { surah, ayahs };
  memoryCache.set(cacheKey, result);
  return result;
}

export async function fetchJuzDetail(juzNumber: number): Promise<JuzDetail> {
  const cacheKey = `juz_detail_${juzNumber}`;
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey) as JuzDetail;
  }

  const [arRes, urRes, enRes] = await Promise.all([
    fetchWithTimeout(`${ALQURAN_BASE}/juz/${juzNumber}/quran-uthmani`, 16000),
    fetchWithTimeout(`${ALQURAN_BASE}/juz/${juzNumber}/ur.jalandhry`, 16000),
    fetchWithTimeout(`${ALQURAN_BASE}/juz/${juzNumber}/en.sahih`, 16000),
  ]);

  if (!arRes.ok || !urRes.ok || !enRes.ok) {
    throw new Error(`Unable to fetch Juz ${juzNumber} from the Quran API.`);
  }

  const [arJson, urJson, enJson] = await Promise.all([arRes.json(), urRes.json(), enRes.json()]);
  const arAyahs = arJson?.data?.ayahs;
  const urAyahs = urJson?.data?.ayahs;
  const enAyahs = enJson?.data?.ayahs;

  if (!Array.isArray(arAyahs) || !Array.isArray(urAyahs) || !Array.isArray(enAyahs)) {
    throw new Error(`Incomplete Juz ${juzNumber} data received.`);
  }

  const ayahs: AyahEntry[] = arAyahs.map((a: Record<string, unknown>, idx: number) => {
    const surahObj = (a.surah as Record<string, unknown>) || {};
    const sNum = Number(surahObj.number || 1);
    const numInSurah = Number(a.numberInSurah);
    return {
      number: Number(a.number),
      numberInSurah: numInSurah,
      juz: juzNumber,
      page: Number(a.page),
      arabic: stripLeadingBismillah(String(a.text), sNum, numInSurah),
      urdu: String(urAyahs[idx]?.text ?? ''),
      english: String(enAyahs[idx]?.text ?? ''),
      surahNumber: sNum,
      surahName: String(surahObj.name ?? ''),
      surahEnglishName: String(surahObj.englishName ?? ''),
    };
  });

  const detail = { juzNumber, ayahs };
  memoryCache.set(cacheKey, detail);
  return detail;
}

export async function fetchDailyAyat(reference: string): Promise<{
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumberInSurah: number;
  arabic: string;
  urdu: string;
  english: string;
}> {
  const cacheKey = `daily_ayat_${reference}`;
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey) as {
      surahNumber: number;
      surahName: string;
      surahEnglishName: string;
      ayahNumberInSurah: number;
      arabic: string;
      urdu: string;
      english: string;
    };
  }

  const res = await fetchWithTimeout(
    `${ALQURAN_BASE}/ayah/${reference}/editions/quran-uthmani,ur.jalandhry,en.sahih`
  );
  if (!res.ok) {
    throw new Error('Unable to load Daily Ayat from the Quran API.');
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 3) {
    throw new Error('Incomplete Daily Ayat data received.');
  }

  const [ar, ur, en] = json.data;
  const result = {
    surahNumber: Number(ar.surah.number),
    surahName: String(ar.surah.name),
    surahEnglishName: String(ar.surah.englishName),
    ayahNumberInSurah: Number(ar.numberInSurah),
    arabic: String(ar.text),
    urdu: String(ur.text),
    english: String(en.text),
  };

  memoryCache.set(cacheKey, result);
  return result;
}

export async function fetchSurahAudio(surahNumber: number, reciterId: string): Promise<AudioAyah[]> {
  const cacheKey = `audio_${surahNumber}_${reciterId}`;
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey) as AudioAyah[];
  }

  const res = await fetchWithTimeout(`${ALQURAN_BASE}/surah/${surahNumber}/${reciterId}`);
  if (!res.ok) {
    throw new Error('Unable to load audio recitation metadata from the Quran API.');
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data?.ayahs)) {
    throw new Error('Audio recitation data unavailable for this Surah.');
  }

  const ayahs: AudioAyah[] = json.data.ayahs.map((a: Record<string, unknown>) => ({
    number: Number(a.number),
    numberInSurah: Number(a.numberInSurah),
    audio: String(a.audio),
    text: String(a.text),
  }));

  memoryCache.set(cacheKey, ayahs);
  return ayahs;
}
