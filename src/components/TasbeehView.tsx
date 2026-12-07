import React, { useState } from 'react';
import { RotateCcw, CheckCircle2, Plus } from 'lucide-react';
import { TasbeehHistoryDay, TasbeehPreset } from '../types';

const TASBEEH_PRESETS: TasbeehPreset[] = [
  {
    id: 'subhanallah',
    title: 'SubhanAllah',
    arabic: 'سُبْحَانَ اللَّهِ',
    urdu: 'اللہ پاک ہے',
    english: 'Glory be to Allah',
    target: 33,
  },
  {
    id: 'alhamdulillah',
    title: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    urdu: 'تمام تعریفیں اللہ کے لیے ہیں',
    english: 'All praise is due to Allah',
    target: 33,
  },
  {
    id: 'allahuakbar',
    title: 'Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    urdu: 'اللہ سب سے بڑا ہے',
    english: 'Allah is the Greatest',
    target: 34,
  },
  {
    id: 'astaghfirullah',
    title: 'Astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    urdu: 'میں اللہ سے بخشش مانگتا ہوں',
    english: 'I seek forgiveness from Allah',
    target: 100,
  },
  {
    id: 'tahlil',
    title: 'La ilaha illAllah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    urdu: 'اللہ کے سوا کوئی معبود نہیں',
    english: 'There is no deity worthy of worship except Allah',
    target: 100,
  },
  {
    id: 'durood',
    title: 'Durood Sharif',
    arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    urdu: 'اے اللہ! محمد ﷺ پر رحمت نازل فرما',
    english: 'O Allah, send blessings upon Muhammad',
    target: 33,
  },
];

interface TasbeehViewProps {
  todayKey: string;
  history: TasbeehHistoryDay[];
  onRecordDhikr: (presetId: string, amount: number) => void;
}

export const TasbeehView: React.FC<TasbeehViewProps> = ({
  todayKey,
  history,
  onRecordDhikr,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('subhanallah');
  const [sessionCount, setSessionCount] = useState<number>(0);
  const [customTarget, setCustomTarget] = useState<number>(33);
  const [completedNotice, setCompletedNotice] = useState<string | null>(null);

  const activePreset =
    TASBEEH_PRESETS.find((p) => p.id === selectedPresetId) ?? TASBEEH_PRESETS[0];

  const todayEntry = history.find((h) => h.date === todayKey) ?? {
    date: todayKey,
    totalCount: 0,
    breakdown: {},
  };

  const progressRatio = customTarget > 0 ? Math.min(1, sessionCount / customTarget) : 0;
  const ringRadius = 110;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const handleSelectPreset = (preset: TasbeehPreset) => {
    setSelectedPresetId(preset.id);
    setCustomTarget(preset.target);
    setSessionCount(0);
    setCompletedNotice(null);
  };

  const handleIncrement = () => {
    const next = sessionCount + 1;
    setSessionCount(next);
    onRecordDhikr(activePreset.id, 1);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(next === customTarget ? [25, 30, 25] : 12);
      } catch {
        // Ignore vibration API errors
      }
    }

    if (customTarget > 0 && next === customTarget) {
      setCompletedNotice(`Completed ${customTarget}× ${activePreset.title}`);
    } else if (completedNotice) {
      setCompletedNotice(null);
    }
  };

  const handleReset = () => {
    setSessionCount(0);
    setCompletedNotice(null);
  };

  const recentDays = [...history]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Dhikr & Remembrance · Saved Locally
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            Digital Tasbeeh
          </h1>
        </div>
        <div className="text-sm text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
          Today's Total:{' '}
          <span className="font-semibold text-emerald-800 dark:text-amber-300">
            {todayEntry.totalCount}
          </span>{' '}
          Dhikr
        </div>
      </div>

      {/* Dhikr Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {TASBEEH_PRESETS.map((preset) => {
          const active = preset.id === activePreset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`min-h-[68px] rounded-2xl border p-3 text-left transition-colors cursor-pointer flex flex-col justify-between ${
                active
                  ? 'border-emerald-800 bg-emerald-800 text-white dark:border-amber-400/60 dark:bg-emerald-900'
                  : 'border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] text-[#0F241D] dark:text-[#F4F7F5] hover:border-emerald-700/40'
              }`}
            >
              <span
                className={`font-arabic text-base text-right block ${
                  active ? 'text-amber-200' : 'text-emerald-800 dark:text-amber-300'
                }`}
                dir="rtl"
                lang="ar"
              >
                {preset.arabic}
              </span>
              <span className="text-xs font-medium truncate mt-1">{preset.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Counter & Daily Log Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Counter Card */}
        <section className="lg:col-span-7 rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 sm:p-8 flex flex-col items-center justify-between gap-6">
          <div className="text-center space-y-2 max-w-md">
            <p
              className="font-arabic text-3xl sm:text-4xl text-emerald-900 dark:text-amber-300"
              dir="rtl"
              lang="ar"
            >
              {activePreset.arabic}
            </p>
            <p className="font-urdu text-lg text-[#2D463D] dark:text-emerald-100/90" dir="rtl" lang="ur">
              {activePreset.urdu}
            </p>
            <p className="text-xs text-[#475D54] dark:text-[#9AB2A7]">{activePreset.english}</p>
          </div>

          {/* Large Circular Interactive Counter */}
          <button
            type="button"
            onClick={handleIncrement}
            aria-label={`Count ${activePreset.title}. Current count ${sessionCount}`}
            className="relative w-64 h-64 rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/40 active:scale-[0.97] transition-transform cursor-pointer select-none"
          >
            <svg className="w-64 h-64 -rotate-90" viewBox="0 0 260 260" aria-hidden="true">
              <circle
                cx="130"
                cy="130"
                r={ringRadius}
                fill="none"
                strokeWidth="10"
                className="stroke-emerald-100 dark:stroke-emerald-950"
              />
              {customTarget > 0 && (
                <circle
                  cx="130"
                  cy="130"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="stroke-emerald-700 dark:stroke-amber-400 transition-all duration-150"
                />
              )}
            </svg>
            <div className="absolute inset-6 rounded-full bg-gradient-to-b from-[#F1F7F4] to-white dark:from-[#0E241C] dark:to-[#081611] border border-[#E5ECE8] dark:border-[#1B382C] flex flex-col items-center justify-center gap-1 shadow-inner">
              <span className="text-5xl sm:text-6xl font-bold tabular-nums text-[#0F241D] dark:text-[#F4F7F5]">
                {sessionCount}
              </span>
              <span className="text-xs font-medium text-[#475D54] dark:text-[#9AB2A7] tabular-nums">
                {customTarget > 0 ? `Target ${customTarget}` : 'Open Count'}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-amber-300">
                <Plus className="w-3.5 h-3.5" />
                <span>Tap to Count</span>
              </span>
            </div>
          </button>

          {completedNotice && (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-amber-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>{completedNotice}</span>
            </div>
          )}

          {/* Target & Reset Controls */}
          <div className="w-full pt-4 border-t border-[#E5ECE8] dark:border-[#1B382C] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[#475D54] dark:text-[#9AB2A7] mr-1">Target:</span>
              {[33, 99, 100, 0].map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setCustomTarget(target)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    customTarget === target
                      ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'bg-[#F1F7F4] dark:bg-emerald-950/60 text-[#475D54] dark:text-[#9AB2A7]'
                  }`}
                >
                  {target === 0 ? '∞' : target}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium text-[#475D54] dark:text-[#9AB2A7] hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Counter</span>
            </button>
          </div>
        </section>

        {/* Daily Breakdown & 7-Day Log */}
        <section className="lg:col-span-5 rounded-3xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-6 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
              Daily Saved Counts
            </h2>
            <p className="text-xs text-[#475D54] dark:text-[#9AB2A7] mt-0.5">
              Every tap is automatically saved for today ({todayKey}).
            </p>
          </div>

          <div className="space-y-2.5">
            {TASBEEH_PRESETS.map((preset) => {
              const count = todayEntry.breakdown[preset.id] ?? 0;
              return (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-[#E5ECE8] dark:border-[#1B382C] last:border-b-0"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0F241D] dark:text-[#F4F7F5]">
                      {preset.title}
                    </p>
                    <p className="text-xs text-[#475D54] dark:text-[#9AB2A7]">{preset.english}</p>
                  </div>
                  <span className="text-base font-semibold tabular-nums text-emerald-800 dark:text-amber-300">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {recentDays.length > 0 && (
            <div className="pt-4 border-t border-[#E5ECE8] dark:border-[#1B382C] space-y-2.5">
              <h3 className="text-xs font-semibold text-[#475D54] dark:text-[#9AB2A7]">
                Recent Days
              </h3>
              <div className="space-y-2">
                {recentDays.map((day) => (
                  <div
                    key={day.date}
                    className="flex items-center justify-between text-xs tabular-nums"
                  >
                    <span className="text-[#475D54] dark:text-[#9AB2A7]">
                      {day.date === todayKey ? `${day.date} (Today)` : day.date}
                    </span>
                    <span className="font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
                      {day.totalCount} Dhikr
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
