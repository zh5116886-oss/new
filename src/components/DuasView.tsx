import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { AUTHENTIC_DUAS } from '../data/duas';
import { UserSettings } from '../types';

interface DuasViewProps {
  settings: UserSettings;
}

export const DuasView: React.FC<DuasViewProps> = ({ settings }) => {
  const [category, setCategory] = useState<'all' | 'morning' | 'evening' | 'daily'>('all');
  const [counts, setCounts] = useState<Record<string, number>>({});

  const filtered = AUTHENTIC_DUAS.filter((d) =>
    category === 'all' ? true : d.category === category
  );

  const handleTap = (id: string, target: number) => {
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      const next = current < target ? current + 1 : current;
      return { ...prev, [id]: next };
    });
  };

  const handleReset = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Authentic Quran & Sunnah Supplications
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
            Duas & Azkar
          </h1>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F7F4] dark:bg-[#0D1F18] border border-[#E5ECE8] dark:border-[#1B382C] self-start md:self-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'morning', label: 'Morning Azkar' },
              { id: 'evening', label: 'Evening Azkar' },
              { id: 'daily', label: 'Daily Duas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === tab.id
                  ? 'bg-white dark:bg-emerald-800 text-emerald-900 dark:text-white shadow-sm'
                  : 'text-[#475D54] dark:text-[#9AB2A7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((dua) => {
          const current = counts[dua.id] ?? 0;
          const done = current >= dua.recommendedCount;

          return (
            <article
              key={dua.id}
              className="rounded-2xl border border-[#E5ECE8] dark:border-[#1B382C] bg-white dark:bg-[#0D1F18] p-5 sm:p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5ECE8] dark:border-[#1B382C]">
                <div>
                  <p className="text-xs text-[#475D54] dark:text-[#9AB2A7]">
                    {dua.category === 'morning'
                      ? 'Morning Azkar'
                      : dua.category === 'evening'
                      ? 'Evening Azkar'
                      : 'Daily Dua'}{' '}
                    · {dua.reference}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F241D] dark:text-[#F4F7F5]">
                    {dua.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTap(dua.id, dua.recommendedCount)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      done
                        ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                        : 'bg-[#F1F7F4] dark:bg-emerald-950/70 text-emerald-900 dark:text-amber-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                    }`}
                  >
                    {done
                      ? `Completed (${dua.recommendedCount}×)`
                      : `Recite ${current} / ${dua.recommendedCount}`}
                  </button>
                  {current > 0 && (
                    <button
                      type="button"
                      aria-label={`Reset counter for ${dua.title}`}
                      onClick={() => handleReset(dua.id)}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E5ECE8] dark:border-[#1B382C] text-[#475D54] dark:text-[#9AB2A7] hover:text-rose-600 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <p
                className="font-arabic text-right text-[#0F241D] dark:text-[#F4F7F5]"
                style={{ fontSize: `${Math.max(24, settings.arabicFontSize - 2)}px` }}
                dir="rtl"
                lang="ar"
              >
                {dua.arabic}
              </p>

              {(settings.language === 'both' || settings.language === 'urdu') && (
                <p
                  className="font-urdu text-right text-lg text-[#2D463D] dark:text-emerald-100/90"
                  dir="rtl"
                  lang="ur"
                >
                  {dua.urdu}
                </p>
              )}

              {(settings.language === 'both' || settings.language === 'english') && (
                <p className="text-sm sm:text-base text-[#475D54] dark:text-[#9AB2A7] leading-relaxed">
                  {dua.english}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
