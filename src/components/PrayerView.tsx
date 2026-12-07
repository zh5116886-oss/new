import React, { useEffect, useState, useCallback } from 'react';
import { Compass, MapPin, Navigation } from 'lucide-react';
import { PrayerTimingsData, UserSettings } from '../types';
import {
  CALCULATION_METHODS,
  calculateQiblaDirection,
  fetchPrayerTimings,
  PRESET_CITIES,
} from '../services/prayerApi';

interface PrayerViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
}

function getNextPrayer(timings: PrayerTimingsData['timings']): {
  name: string;
  time: string;
  remaining: string;
} {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const order: Array<{ name: string; time: string }> = [
    { name: 'Fajr', time: timings.Fajr },
    { name: 'Dhuhr', time: timings.Dhuhr },
    { name: 'Asr', time: timings.Asr },
    { name: 'Maghrib', time: timings.Maghrib },
    { name: 'Isha', time: timings.Isha },
  ];

  for (const p of order) {
    const [h, m] = p.time.split(':').map(Number);
    const mins = h * 60 + m;
    if (mins > nowMinutes) {
      const diff = mins - nowMinutes;
      const hrs = Math.floor(diff / 60);
      const remMins = diff % 60;
      return {
        name: p.name,
        time: p.time,
        remaining: hrs > 0 ? `in ${hrs}h ${remMins}m` : `in ${remMins}m`,
      };
    }
  }

  // Otherwise Fajr tomorrow
  const [fh, fm] = timings.Fajr.split(':').map(Number);
  const diff = 24 * 60 - nowMinutes + fh * 60 + fm;
  const hrs = Math.floor(diff / 60);
  const remMins = diff % 60;
  return {
    name: 'Fajr',
    time: timings.Fajr,
    remaining: `in ${hrs}h ${remMins}m`,
  };
}

export const PrayerView: React.FC<PrayerViewProps> = ({ settings, onUpdateSettings }) => {
  const presetCity =
    PRESET_CITIES.find((c) => c.id === settings.selectedCityId) ?? PRESET_CITIES[0];

  const activeCoords = settings.customLocation
    ? {
        label: settings.customLocation.name,
        latitude: settings.customLocation.latitude,
        longitude: settings.customLocation.longitude,
      }
    : {
        label: `${presetCity.name}, ${presetCity.country}`,
        latitude: presetCity.latitude,
        longitude: presetCity.longitude,
      };

  const [prayerData, setPrayerData] = useState<PrayerTimingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  // Device compass sensor state
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [sensorState, setSensorState] = useState<
    'idle' | 'needs-permission' | 'active' | 'unavailable'
  >('idle');

  const qibla = calculateQiblaDirection(activeCoords.latitude, activeCoords.longitude);

  const loadTimings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPrayerTimings(
        activeCoords.latitude,
        activeCoords.longitude,
        settings.calculationMethod
      );
      setPrayerData(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch prayer timings from AlAdhan API.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeCoords.latitude, activeCoords.longitude, settings.calculationMethod]);

  useEffect(() => {
    loadTimings();
  }, [loadTimings]);

  // Attach device orientation listeners where supported
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorState('unavailable');
      return;
    }

    const DeviceOrientationAny = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DeviceOrientationAny.requestPermission === 'function') {
      setSensorState('needs-permission');
      return;
    }

    let receivedHeading = false;
    const timeoutId = window.setTimeout(() => {
      if (!receivedHeading) {
        setSensorState('unavailable');
      }
    }, 1800);

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const iosEvent = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      let heading: number | null = null;
      if (typeof iosEvent.webkitCompassHeading === 'number') {
        heading = iosEvent.webkitCompassHeading;
      } else if (typeof event.alpha === 'number' && event.alpha !== null) {
        heading = (360 - event.alpha) % 360;
      }
      if (heading !== null && Number.isFinite(heading)) {
        receivedHeading = true;
        window.clearTimeout(timeoutId);
        setCompassHeading(heading);
        setSensorState('active');
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientation as EventListener,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const handleRequestCompassPermission = async () => {
    const DeviceOrientationAny = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DeviceOrientationAny?.requestPermission !== 'function') return;

    try {
      const response = await DeviceOrientationAny.requestPermission();
      if (response === 'granted') {
        const handleIos = (event: DeviceOrientationEvent) => {
          const iosEvent = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
          if (typeof iosEvent.webkitCompassHeading === 'number') {
            setCompassHeading(iosEvent.webkitCompassHeading);
            setSensorState('active');
          }
        };
        window.addEventListener('deviceorientation', handleIos, true);
      } else {
        setSensorState('unavailable');
      }
    } catch {
      setSensorState('unavailable');
    }
  };

  const handleUseMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('Geolocation is not supported by this browser.');
      return;
    }
    setGeoStatus('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdateSettings({
          customLocation: {
            name: `Current Location (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        });
        setGeoStatus(null);
      },
      () => {
        setGeoStatus('Location permission was denied. Please choose a city from the list.');
      },
      { timeout: 10000 }
    );
  };

  const nextPrayer = prayerData ? getNextPrayer(prayerData.timings) : null;
  const qiblaNeedleRotation =
    compassHeading !== null
      ? (qibla.bearingDegrees - compassHeading + 360) % 360
      : qibla.bearingDegrees;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Verified AlAdhan Timings & Spherical Qibla Bearing
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
          Prayer Times & Qibla
        </h1>
      </div>

      {/* Location & Method Controls */}
      <div className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <label className="md:col-span-5 block space-y-1.5">
          <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
            City / Location
          </span>
          <select
            value={settings.customLocation ? '__custom__' : settings.selectedCityId}
            onChange={(e) => {
              const city = PRESET_CITIES.find((c) => c.id === e.target.value);
              if (city) {
                onUpdateSettings({
                  selectedCityId: city.id,
                  customLocation: null,
                  calculationMethod: city.defaultMethod,
                });
              }
            }}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-[#FAFBF9] dark:bg-[#07130F] text-sm text-[#0F241D] dark:text-[#F4F7F5]"
          >
            {settings.customLocation && (
              <option value="__custom__">{settings.customLocation.name}</option>
            )}
            {PRESET_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}, {c.country}
              </option>
            ))}
          </select>
        </label>

        <label className="md:col-span-4 block space-y-1.5">
          <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
            Calculation Method
          </span>
          <select
            value={settings.calculationMethod}
            onChange={(e) => onUpdateSettings({ calculationMethod: Number(e.target.value) })}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] bg-[#FAFBF9] dark:bg-[#07130F] text-sm text-[#0F241D] dark:text-[#F4F7F5]"
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <div className="md:col-span-3">
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-4 h-4" />
            <span>Use My Location</span>
          </button>
        </div>

        {geoStatus && (
          <p className="md:col-span-12 text-xs text-[#475D54] dark:text-[#9AB2A7]">{geoStatus}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Prayer Times Card */}
        <section className="lg:col-span-7 rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5ECE8] dark:border-[#1B382C]">
            <div>
              <p className="text-xs text-[#475D54] dark:text-[#9AB2A7]">{activeCoords.label}</p>
              <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
                {prayerData ? prayerData.hijriDate : 'Loading Hijri Date...'}
              </h2>
              {prayerData && (
                <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] mt-0.5">
                  {prayerData.gregorianDate} · {prayerData.timezone}
                </p>
              )}
            </div>

            {nextPrayer && (
              <div className="text-right">
                <p className="text-xs font-medium text-emerald-700 dark:text-amber-300">
                  Next Prayer
                </p>
                <p className="text-lg font-semibold text-[#0F241D] dark:text-[#F4F7F5] tabular-nums">
                  {nextPrayer.name} · {nextPrayer.time}
                </p>
                <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                  {nextPrayer.remaining}
                </p>
              </div>
            )}
          </div>

          {loading && (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-emerald-100/50 dark:bg-emerald-950/50"
                />
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="py-6 text-center space-y-4">
              <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
              <button
                type="button"
                onClick={loadTimings}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
              >
                Retry Prayer Times
              </button>
            </div>
          )}

          {!loading && !error && prayerData && (
            <div className="divide-y divide-[#E5ECE8] dark:divide-[#1B382C]">
              {(
                [
                  { key: 'Fajr', label: 'Fajr', arabic: 'الفجر' },
                  { key: 'Sunrise', label: 'Sunrise', arabic: 'الشروق' },
                  { key: 'Dhuhr', label: 'Dhuhr', arabic: 'الظهر' },
                  { key: 'Asr', label: 'Asr', arabic: 'العصر' },
                  { key: 'Maghrib', label: 'Maghrib', arabic: 'المغرب' },
                  { key: 'Isha', label: 'Isha', arabic: 'العشاء' },
                ] as const
              ).map((row) => {
                const isNext = nextPrayer?.name === row.key;
                return (
                  <div
                    key={row.key}
                    className={`py-3.5 px-3 rounded-xl flex items-center justify-between gap-4 ${
                      isNext ? 'bg-[#F1F7F4] dark:bg-emerald-950/70' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-base text-[#0F241D] dark:text-[#F4F7F5]">
                        {row.label}
                      </span>
                      <span
                        className="font-arabic text-lg text-emerald-800 dark:text-amber-300"
                        dir="rtl"
                        lang="ar"
                      >
                        {row.arabic}
                      </span>
                    </div>
                    <span className="text-base font-semibold tabular-nums text-[#0F241D] dark:text-[#F4F7F5]">
                      {prayerData.timings[row.key]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Qibla Compass Card */}
        <section className="lg:col-span-5 rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 sm:p-7 flex flex-col items-center justify-between gap-5">
          <div className="w-full flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Direction to Kaaba
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
                Qibla Compass
              </h2>
            </div>
            <Compass className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>

          {/* Compass Dial */}
          <div className="relative w-56 h-56 rounded-full border-2 border-[#E5ECE8] dark:border-[#1B382C] bg-[#FAFBF9] dark:bg-[#07130F] flex items-center justify-center">
            <span className="absolute top-2.5 text-xs font-bold text-emerald-800 dark:text-amber-300">
              N
            </span>
            <span className="absolute bottom-2.5 text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
              S
            </span>
            <span className="absolute right-3 text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
              E
            </span>
            <span className="absolute left-3 text-xs font-medium text-[#475D54] dark:text-[#9AB2A7]">
              W
            </span>

            {/* Qibla Pointer Needle */}
            <div
              className="w-40 h-40 flex items-center justify-center transition-transform duration-200"
              style={{ transform: `rotate(${qiblaNeedleRotation}deg)` }}
            >
              <div className="flex flex-col items-center -mt-8">
                <Navigation className="w-8 h-8 text-emerald-700 dark:text-amber-400 fill-emerald-700 dark:fill-amber-400" />
                <span className="mt-1 text-[10px] font-bold tracking-wider text-emerald-900 dark:text-amber-200">
                  KAABA
                </span>
              </div>
            </div>
          </div>

          <div className="text-center space-y-2 w-full">
            <p className="text-xl font-semibold tabular-nums text-[#0F241D] dark:text-[#F4F7F5]">
              {qibla.bearingDegrees}° {qibla.cardinal} from True North
            </p>
            <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
              Distance to Makkah: {qibla.distanceKm.toLocaleString()} km
            </p>

            {sensorState === 'needs-permission' && (
              <button
                type="button"
                onClick={handleRequestCompassPermission}
                className="mt-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
              >
                Enable Live Compass Sensor
              </button>
            )}

            <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] pt-1">
              {sensorState === 'active'
                ? 'Live device compass sensor active — rotate your device to align.'
                : sensorState === 'needs-permission'
                ? 'Grant motion sensor access to orient the needle dynamically.'
                : 'Live compass sensor unavailable on this device. Face the bearing shown above relative to True North.'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
