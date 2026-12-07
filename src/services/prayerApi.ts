import { CityOption, PrayerTimingsData } from '../types';

const ALADHAN_BASE = 'https://api.aladhan.com/v1';

// Exact Kaaba coordinates in Masjid al-Haram, Makkah
const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export const PRESET_CITIES: CityOption[] = [
  { id: 'lahore', name: 'Lahore', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587, defaultMethod: 1 },
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011, defaultMethod: 1 },
  { id: 'islamabad', name: 'Islamabad', country: 'Pakistan', latitude: 33.6844, longitude: 73.0479, defaultMethod: 1 },
  { id: 'makkah', name: 'Makkah', country: 'Saudi Arabia', latitude: 21.3891, longitude: 39.8579, defaultMethod: 4 },
  { id: 'madinah', name: 'Madinah', country: 'Saudi Arabia', latitude: 24.5247, longitude: 39.5692, defaultMethod: 4 },
  { id: 'dubai', name: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, defaultMethod: 4 },
  { id: 'istanbul', name: 'Istanbul', country: 'Turkey', latitude: 41.0082, longitude: 28.9784, defaultMethod: 13 },
  { id: 'cairo', name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, defaultMethod: 5 },
  { id: 'london', name: 'London', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, defaultMethod: 3 },
  { id: 'toronto', name: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832, defaultMethod: 2 },
  { id: 'new_york', name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, defaultMethod: 2 },
  { id: 'kuala_lumpur', name: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.139, longitude: 101.6869, defaultMethod: 3 },
  { id: 'jakarta', name: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456, defaultMethod: 3 },
  { id: 'dhaka', name: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125, defaultMethod: 1 },
];

export const CALCULATION_METHODS = [
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 2, name: 'Islamic Society of North America (ISNA)' },
  { id: 3, name: 'Muslim World League (MWL)' },
  { id: 4, name: 'Umm Al-Qura University, Makkah' },
  { id: 5, name: 'Egyptian General Authority of Survey' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey' },
];

export async function fetchPrayerTimings(
  latitude: number,
  longitude: number,
  method: number
): Promise<PrayerTimingsData> {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(
      `${ALADHAN_BASE}/timings/${dd}-${mm}-${yyyy}?latitude=${latitude}&longitude=${longitude}&method=${method}`,
      { signal: controller.signal }
    );
    if (!res.ok) {
      throw new Error('Unable to connect to the Prayer Times API.');
    }
    const json = await res.json();
    if (json.code !== 200 || !json.data?.timings) {
      throw new Error('Invalid response from Prayer Times API.');
    }

    const t = json.data.timings;
    const hijri = json.data.date?.hijri;
    const greg = json.data.date?.gregorian;

    return {
      timings: {
        Fajr: String(t.Fajr).slice(0, 5),
        Sunrise: String(t.Sunrise).slice(0, 5),
        Dhuhr: String(t.Dhuhr).slice(0, 5),
        Asr: String(t.Asr).slice(0, 5),
        Maghrib: String(t.Maghrib).slice(0, 5),
        Isha: String(t.Isha).slice(0, 5),
      },
      hijriDate: hijri
        ? `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} AH`
        : '',
      hijriMonthAr: hijri?.month?.ar || '',
      hijriWeekdayAr: hijri?.weekday?.ar || '',
      gregorianDate: json.data.date?.readable || `${dd}-${mm}-${yyyy}`,
      timezone: json.data.meta?.timezone || '',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function calculateQiblaDirection(latitude: number, longitude: number): {
  bearingDegrees: number;
  cardinal: string;
  distanceKm: number;
} {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1 = toRad(latitude);
  const lng1 = toRad(longitude);
  const lat2 = toRad(KAABA_LAT);
  const lng2 = toRad(KAABA_LNG);

  const dLng = lng2 - lng1;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  let bearing = toDeg(Math.atan2(y, x));
  bearing = (bearing + 360) % 360;

  const cardinals = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const cardinal = cardinals[Math.round(bearing / 22.5) % 16];

  // Haversine distance to Makkah in km
  const R = 6371;
  const dLat = lat2 - lat1;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  return { bearingDegrees: Math.round(bearing * 10) / 10, cardinal, distanceKm };
}
