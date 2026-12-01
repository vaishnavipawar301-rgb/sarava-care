import React from 'react';

interface SarvaLogoProps {
  compact?: boolean;
}

export const SarvaLogo: React.FC<SarvaLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="sarvaGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0d9488" />
            <stop offset="55%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#sarvaGrad)" />
        <path
          d="M32 50C32 50 14 39.2 14 25.5C14 19.7 18.5 15 24.2 15C27.6 15 30.6 16.7 32 19.3C33.4 16.7 36.4 15 39.8 15C45.5 15 50 19.7 50 25.5C50 39.2 32 50 32 50Z"
          fill="white"
          fillOpacity="0.18"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M29.5 24H34.5V29.5H40V34.5H34.5V40H29.5V34.5H24V29.5H29.5V24Z" fill="white" />
        <path
          d="M17 33H21.5L24 27.5L27.5 37.5L30.2 31.5H34.5"
          stroke="#99f6e4"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <div className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-teal-600 via-sky-600 to-emerald-600 bg-clip-text text-transparent dark:from-teal-300 dark:via-sky-300 dark:to-emerald-300">
            Sarva Care
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Complete Health Companion
          </div>
        </div>
      )}
    </div>
  );
};
