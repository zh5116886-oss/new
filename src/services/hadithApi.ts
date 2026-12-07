import { HadithItem } from '../types';

const HADITH_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';

export interface HadithBookMeta {
  id: 'bukhari' | 'muslim' | 'tirmidhi' | 'abudawud';
  name: string;
  arabicName: string;
  compiler: string;
  featuredSections: { id: string; title: string }[];
}

export const HADITH_BOOKS: HadithBookMeta[] = [
  {
    id: 'bukhari',
    name: 'Sahih al-Bukhari',
    arabicName: 'صحيح البخاري',
    compiler: 'Imam Muhammad al-Bukhari',
    featuredSections: [
      { id: '1', title: 'Revelation' },
      { id: '2', title: 'Belief (Iman)' },
      { id: '3', title: 'Knowledge (Al-Ilm)' },
      { id: '8', title: 'Prayers (Salat)' },
      { id: '11', title: 'Friday Prayer' },
      { id: '78', title: 'Good Manners (Al-Adab)' },
      { id: '80', title: 'Invocations (Ad-Daawat)' },
      { id: '81', title: 'Heart-Softening (Ar-Riqaq)' },
    ],
  },
  {
    id: 'muslim',
    name: 'Sahih Muslim',
    arabicName: 'صحيح مسلم',
    compiler: 'Imam Muslim ibn al-Hajjaj',
    featuredSections: [
      { id: '1', title: 'The Book of Faith' },
      { id: '4', title: 'The Book of Prayers' },
      { id: '13', title: 'The Book of Fasting' },
      { id: '45', title: 'Virtue, Enjoining Good & Manners' },
      { id: '48', title: 'Remembrance of Allah & Supplication' },
    ],
  },
  {
    id: 'tirmidhi',
    name: "Jami' at-Tirmidhi",
    arabicName: 'جامع الترمذي',
    compiler: 'Imam Abu Isa at-Tirmidhi',
    featuredSections: [
      { id: '2', title: 'The Book on Salat' },
      { id: '27', title: 'Righteousness & Maintaining Ties' },
      { id: '48', title: 'The Book on Supplications' },
    ],
  },
  {
    id: 'abudawud',
    name: 'Sunan Abi Dawud',
    arabicName: 'سنن أبي داود',
    compiler: 'Imam Abu Dawud as-Sijistani',
    featuredSections: [
      { id: '1', title: 'Purification (Al-Taharah)' },
      { id: '2', title: 'Prayer (Al-Salat)' },
      { id: '43', title: 'General Behavior (Al-Adab)' },
    ],
  },
];

const sectionCache = new Map<string, HadithItem[]>();

interface RawHadithResponse {
  metadata?: {
    name?: string;
    section?: Record<string, string>;
  };
  hadiths?: Array<{
    hadithnumber: number;
    arabicnumber?: number | string;
    text: string;
  }>;
}

export async function fetchHadithSection(
  bookId: HadithBookMeta['id'],
  sectionId: string
): Promise<HadithItem[]> {
  const key = `${bookId}_${sectionId}`;
  if (sectionCache.has(key)) {
    return sectionCache.get(key) as HadithItem[];
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 14000);

  try {
    const [araRes, urdRes, engRes] = await Promise.all([
      fetch(`${HADITH_CDN_BASE}/editions/ara-${bookId}/sections/${sectionId}.json`, {
        signal: controller.signal,
      }),
      fetch(`${HADITH_CDN_BASE}/editions/urd-${bookId}/sections/${sectionId}.json`, {
        signal: controller.signal,
      }),
      fetch(`${HADITH_CDN_BASE}/editions/eng-${bookId}/sections/${sectionId}.json`, {
        signal: controller.signal,
      }),
    ]);

    if (!araRes.ok || !urdRes.ok || !engRes.ok) {
      throw new Error('Unable to load Hadith records from the verified Hadith archive.');
    }

    const [araJson, urdJson, engJson]: [RawHadithResponse, RawHadithResponse, RawHadithResponse] =
      await Promise.all([araRes.json(), urdRes.json(), engRes.json()]);

    const urdMap = new Map<number, string>();
    for (const h of urdJson.hadiths ?? []) {
      urdMap.set(Number(h.hadithnumber), h.text);
    }

    const engMap = new Map<number, string>();
    for (const h of engJson.hadiths ?? []) {
      engMap.set(Number(h.hadithnumber), h.text);
    }

    const bookName = araJson.metadata?.name || bookId;
    const sectionObj = engJson.metadata?.section || araJson.metadata?.section || {};
    const sectionName = sectionObj[sectionId] || `Section ${sectionId}`;

    const items: HadithItem[] = (araJson.hadiths ?? [])
      .filter((h) => h.text && h.text.trim().length > 0)
      .map((h) => ({
        hadithNumber: Number(h.hadithnumber),
        arabicNumber: h.arabicnumber ?? h.hadithnumber,
        arabic: h.text.trim(),
        urdu: (urdMap.get(Number(h.hadithnumber)) || '').trim(),
        english: (engMap.get(Number(h.hadithnumber)) || '').trim(),
        bookName,
        sectionName,
      }));

    sectionCache.set(key, items);
    return items;
  } finally {
    window.clearTimeout(timeout);
  }
}
