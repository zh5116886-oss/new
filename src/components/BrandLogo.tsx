import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle 8-point geometric halo */}
      <circle
        cx="32"
        cy="32"
        r="29"
        className="stroke-emerald-800/20 dark:stroke-amber-400/25"
        strokeWidth="1.2"
      />
      {/* Crescent Moon cradling the open Quran */}
      <path
        d="M45.5 16.5C39.2 12.2 30.4 12.6 24.4 17.8C17.8 23.5 17 33.4 22.6 40C27.2 45.4 34.7 46.9 41 44.1C34.2 44.6 27.9 40.4 25.9 33.6C23.8 26.4 27.6 18.8 34.6 16.3C38.4 14.9 42.3 15.1 45.5 16.5Z"
        className="fill-amber-500 dark:fill-amber-400"
      />
      {/* Small 8-point star above crescent tip */}
      <path
        d="M46 21L47.1 23.6L49.7 24.7L47.1 25.8L46 28.4L44.9 25.8L42.3 24.7L44.9 23.6L46 21Z"
        className="fill-amber-500 dark:fill-amber-300"
      />
      {/* Open Holy Quran (Rehal & Pages) */}
      <path
        d="M14 40.5C14 39.4 14.9 38.5 16 38.5C21.2 38.5 26.5 39.7 32 42.5C37.5 39.7 42.8 38.5 48 38.5C49.1 38.5 50 39.4 50 40.5V50.2C50 51.2 49.1 52 48.1 51.9C42.6 51.4 37.3 52.4 32 54.8C26.7 52.4 21.4 51.4 15.9 51.9C14.9 52 14 51.2 14 50.2V40.5Z"
        className="fill-emerald-800 dark:fill-emerald-600"
      />
      {/* Open Quran inner pages */}
      <path
        d="M16.5 40.8C21.3 40.8 26.4 42 31.3 44.5V52.4C26.4 50.2 21.3 49.4 16.5 49.8V40.8Z"
        className="fill-[#FAFBF9] dark:fill-emerald-950"
      />
      <path
        d="M47.5 40.8C42.7 40.8 37.6 42 32.7 44.5V52.4C37.6 50.2 42.7 49.4 47.5 49.8V40.8Z"
        className="fill-[#FAFBF9] dark:fill-emerald-950"
      />
      {/* Subtle Quran page lines */}
      <path
        d="M19.5 44.2C22.4 44.4 25.5 45.1 28.5 46.2M19.5 47C22.4 47.2 25.5 47.8 28.5 48.8M44.5 44.2C41.6 44.4 38.5 45.1 35.5 46.2M44.5 47C41.6 47.2 38.5 47.8 35.5 48.8"
        className="stroke-emerald-700/60 dark:stroke-amber-300/70"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const RubElHizbMark: React.FC<{ number: number | string; className?: string }> = ({
  number,
  className = 'w-10 h-10',
}) => (
  <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
    <svg viewBox="0 0 40 40" fill="none" className="w-full h-full" aria-hidden="true">
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        rx="2"
        className="stroke-emerald-700/40 dark:stroke-amber-400/50 fill-emerald-50/70 dark:fill-emerald-950/60"
        strokeWidth="1.2"
      />
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        rx="2"
        transform="rotate(45 20 20)"
        className="stroke-amber-600/50 dark:stroke-amber-400/50 fill-emerald-50/50 dark:fill-emerald-950/40"
        strokeWidth="1.2"
      />
    </svg>
    <span className="relative z-10 text-xs font-semibold tabular-nums text-emerald-900 dark:text-amber-200">
      {number}
    </span>
  </div>
);
