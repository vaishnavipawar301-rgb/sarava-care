import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  BookOpen,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  Pause,
  Play,
  ShieldCheck,
  Users,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AWARENESS_ARTICLES, HEALTH_REELS } from '../data/mockData';
import { speakText } from '../utils/speech';

const CATEGORIES = [
  'All',
  'Common Diseases',
  'Healthy Eating',
  'Daily Exercise',
  'Personal Hygiene',
  'First Aid',
  'Mental Health',
  "Women's Health",
  'Child Health',
  'Seasonal Illness',
] as const;

export const AwarenessPage: React.FC = () => {
  const { language, alerts, toggleAlert, toggleElderlyMode, elderlyMode } = useApp();

  // Short Health Reels State
  const [reelIdx, setReelIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [likedReels, setLikedReels] = useState<Record<string, boolean>>({});

  // Awareness Article Filter
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [showHindi, setShowHindi] = useState(language === 'hi');

  // Women's Health Period Calendar Helper
  const [lastPeriodDate, setLastPeriodDate] = useState('2026-11-15');
  const [cycleLength, setCycleLength] = useState(28);

  const currentReel = HEALTH_REELS[reelIdx];
  const filteredArticles =
    category === 'All'
      ? AWARENESS_ARTICLES
      : AWARENESS_ARTICLES.filter((a) => a.category === category);

  const nextPeriodEstimate = (() => {
    const d = new Date(lastPeriodDate);
    if (Number.isNaN(d.getTime())) return 'Select a valid date';
    d.setDate(d.getDate() + cycleLength);
    return d.toISOString().slice(0, 10);
  })();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-teal-600" />
            Health Awareness, Short Health Reels & Special Care Corners
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Trustworthy education with WHO, MoHFW India, ICMR & NIMHANS references in English & Hindi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHindi((h) => !h)}
          className="px-4 py-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 text-xs font-bold cursor-pointer"
        >
          {showHindi ? 'Showing: English + हिन्दी' : 'Switch to हिन्दी Summary'}
        </button>
      </div>

      {/* Short Health Reels + Smart Preventive Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Short Health Reel Player */}
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Film className="w-5 h-5 text-rose-600" />
              Short Healthcare Reels ({reelIdx + 1} / {HEALTH_REELS.length})
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous reel"
                onClick={() => setReelIdx((i) => (i - 1 + HEALTH_REELS.length) % HEALTH_REELS.length)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next reel"
                onClick={() => setReelIdx((i) => (i + 1) % HEALTH_REELS.length)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className={`rounded-3xl bg-gradient-to-br ${currentReel.gradient} text-white p-6 sm:p-8 shadow-lg space-y-4`}
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-white/20">
                {currentReel.category} • {currentReel.durationSec}s
              </span>
              <span className="text-white/90">Source: {currentReel.source}</span>
            </div>

            <div className="space-y-2 py-2">
              <h3 className="text-2xl font-extrabold leading-snug">{currentReel.title}</h3>
              <p className="text-sm font-semibold text-white/90">{currentReel.titleHi}</p>
              <p className="text-sm text-white/95 leading-relaxed pt-2">{currentReel.summary}</p>
              <p className="text-xs text-white/90 bg-black/15 p-3 rounded-2xl">
                <strong>हिन्दी:</strong> {currentReel.summaryHi}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {currentReel.keyTakeaways.map((tip) => (
                <span
                  key={tip}
                  className="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-bold"
                >
                  ✓ {tip}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/20">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReelPlaying((p) => !p)}
                  className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {reelPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {reelPlaying ? 'Pause Reel' : 'Play Reel'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      showHindi ? currentReel.summaryHi : currentReel.summary,
                      showHindi ? 'hi' : 'en'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Listen Narration
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setLikedReels((prev) => ({ ...prev, [currentReel.id]: !prev[currentReel.id] }))
                }
                className="px-3.5 py-2 rounded-xl bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${likedReels[currentReel.id] ? 'fill-white text-white' : ''}`}
                />
                {currentReel.likes + (likedReels[currentReel.id] ? 1 : 0)}
              </button>
            </div>
          </div>
        </div>

        {/* Smart Preventive Health Alerts */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-500" />
            Smart Preventive Alerts
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Toggle routine reminders for checkups, vaccinations, hydration, and sleep.
          </p>
          <div className="space-y-2.5">
            {alerts.map((al) => (
              <div
                key={al.id}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold">{al.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {al.category} • {al.schedule}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleAlert(al.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    al.enabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {al.enabled ? 'ON' : 'OFF'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Women's Health Corner & Elderly Care Corner */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-slate-900 border border-rose-200 dark:border-rose-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold flex items-center gap-2 text-rose-800 dark:text-rose-200">
              <CalendarHeart className="w-5 h-5" />
              Women’s Health Corner & Period Calendar
            </h2>
            <Link
              to="/doctors?specialty=Gynecologist"
              className="text-xs font-bold text-rose-700 dark:text-rose-300 underline"
            >
              Find Gynecologist →
            </Link>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            Educational cycle tracking, iron-rich nutrition guidance, and pregnancy wellness reminders.
            Does not make medical diagnoses or replace professional prenatal care.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Last Period Start Date</label>
              <input
                type="date"
                value={lastPeriodDate}
                onChange={(e) => setLastPeriodDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Average Cycle (Days)</label>
              <input
                type="number"
                min={21}
                max={35}
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value) || 28)}
                className="w-full px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-xs">
            Estimated Next Cycle Window (Educational Estimate):{' '}
            <strong className="text-rose-700 dark:text-rose-300">{nextPeriodEstimate}</strong>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-sky-50 to-teal-50 dark:from-sky-950/30 dark:to-slate-900 border border-sky-200 dark:border-sky-900 p-6 space-y-4">
          <h2 className="text-lg font-extrabold flex items-center gap-2 text-sky-900 dark:text-sky-200">
            <Users className="w-5 h-5" />
            Elderly Care Assistant
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            Larger fonts, high-contrast touch targets, voice interaction, medicine reminders, and
            one-tap family emergency shortcuts designed for senior citizens.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={toggleElderlyMode}
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
            >
              {elderlyMode ? 'Disable Large-Font Elderly UI' : 'Enable Large-Font Elderly UI'}
            </button>
            <Link
              to="/medicines"
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800 text-xs font-bold"
            >
              Medicine Reminders
            </Link>
            <Link
              to="/emergency"
              className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold"
            >
              Family SOS Shortcuts
            </Link>
          </div>
        </div>
      </section>

      {/* Bilingual Health Awareness Articles */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                category === cat
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((art) => (
            <article
              key={art.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold">
                    {art.category}
                  </span>
                  <span className="text-slate-400">{art.readTime}</span>
                </div>
                <h3 className="font-bold text-base">
                  {showHindi ? art.titleHi : art.titleEn}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {showHindi ? art.summaryHi : art.summaryEn}
                </p>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {(showHindi ? art.tipsHi : art.tipsEn).map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  {art.source}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(showHindi ? art.summaryHi : art.summaryEn, showHindi ? 'hi' : 'en')
                  }
                  className="text-teal-600 font-bold hover:underline cursor-pointer"
                >
                  Listen
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
