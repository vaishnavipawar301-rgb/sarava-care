import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Bot,
  FileHeart,
  Film,
  Gamepad2,
  HeartPulse,
  PhoneCall,
  Pill,
  QrCode,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AWARENESS_ARTICLES, HEALTH_REELS } from '../data/mockData';

export const HomePage: React.FC = () => {
  const { t, lowDataMode, toggleLowDataMode, activeMember, waterGlasses, reminders } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/ai-agent?q=${encodeURIComponent(query)}`);
  };

  const featureCards = [
    {
      title: t.navAi,
      desc: '24/7 voice & chat companion in English, Hindi & regional languages.',
      to: '/ai-agent',
      icon: Bot,
      accent: 'from-teal-500 to-cyan-600',
    },
    {
      title: t.navDoctors,
      desc: 'Smart specialty matching, nearby hospitals, maps & demo booking.',
      to: '/doctors',
      icon: Stethoscope,
      accent: 'from-sky-500 to-blue-600',
    },
    {
      title: t.navMental,
      desc: 'Empathetic AI, mood tracker, breathing, Mind Games & Tele-MANAS.',
      to: '/mental-wellness',
      icon: Sparkles,
      accent: 'from-emerald-500 to-teal-600',
    },
    {
      title: t.navEmergency,
      desc: 'SOS button, 112 calling, ambulance status & cardiac/neuro dispatch.',
      to: '/emergency',
      icon: Siren,
      accent: 'from-rose-500 to-red-600',
    },
    {
      title: t.navMedicine,
      desc: 'Medicine guide, interaction check, reminders & rural doorstep delivery.',
      to: '/medicines',
      icon: Pill,
      accent: 'from-cyan-500 to-sky-600',
    },
    {
      title: t.navRecords,
      desc: 'QR Health ID, AI report scanner/verifier, hydration & progress report.',
      to: '/records',
      icon: FileHeart,
      accent: 'from-teal-600 to-emerald-600',
    },
  ];

  return (
    <div className="space-y-10">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-sky-700 to-emerald-700 text-white p-6 sm:p-10 shadow-xl">
        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-200" />
            <span>Sarva Care • Complete Health Companion • Works in Low Internet</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {t.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-teal-50/95 max-w-2xl leading-relaxed">
            {t.heroSubtitle}
          </p>

          {/* 2. Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-500 text-sm sm:text-base shadow-md focus:outline-none focus:ring-4 focus:ring-teal-300"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm sm:text-base shadow-md transition cursor-pointer"
            >
              Ask Saathi AI
            </button>
          </form>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/patient-dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm shadow transition"
            >
              <BedDouble className="w-4 h-4" />
              Patient Registration & Bed Tracker
            </Link>
            <Link
              to="/ai-agent"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-teal-800 font-bold text-sm shadow hover:bg-teal-50 transition"
            >
              <Bot className="w-4 h-4" />
              {t.btnTalkAi}
            </Link>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-500/30 border border-white/30 text-white font-bold text-sm hover:bg-sky-500/45 transition"
            >
              <Stethoscope className="w-4 h-4" />
              {t.btnFindDoctor}
            </Link>
            <Link
              to="/emergency"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow transition"
            >
              <Siren className="w-4 h-4" />
              {t.btnEmergency}
            </Link>
            <Link
              to="/records"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/25 text-white font-semibold text-sm hover:bg-white/25 transition"
            >
              <QrCode className="w-4 h-4" />
              QR Health ID
            </Link>
          </div>
        </div>
      </section>

      {/* Live Quick Snapshot Bar for Active Family Profile */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Active Profile</p>
            <p className="font-bold text-base">{activeMember.name}</p>
            <p className="text-xs text-teal-600 dark:text-teal-400">
              Blood Group: {activeMember.bloodGroup} • {activeMember.abhaDemoId}
            </p>
          </div>
          <Link
            to="/records"
            className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300"
            aria-label="View QR Health ID"
          >
            <QrCode className="w-6 h-6" />
          </Link>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Today’s Hydration</p>
            <p className="font-bold text-base">{waterGlasses} / 8 Glasses</p>
            <p className="text-xs text-sky-600 dark:text-sky-400">Tap Health Records to update</p>
          </div>
          <Link
            to="/records"
            className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-xs font-bold"
          >
            Track
          </Link>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Active Reminders</p>
            <p className="font-bold text-base">
              {reminders.filter((r) => !r.takenToday).length} Pending Today
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Medicine & wellness alerts
            </p>
          </div>
          <Link
            to="/medicines"
            className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold"
          >
            View
          </Link>
        </div>
      </section>

      {/* 3. Feature Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold">Core Healthcare Modules</h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Designed for urban, rural & elderly users
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-teal-300 dark:hover:border-teal-700 transition flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${card.accent} text-white flex items-center justify-center mb-4 shadow-sm`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-600 dark:text-teal-400">
                  Open Module <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. How Sarva Care Works */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">How Sarva Care Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Tell Us Your Concern',
              body: 'Type or speak in English, Hindi, or regional languages — or scan a medical document photo.',
            },
            {
              step: '02',
              title: 'Get Smart Guidance',
              body: 'Saathi AI explains common non-diagnostic possibilities, checks urgency, and prepares a doctor visit summary.',
            },
            {
              step: '03',
              title: 'Connect With Support',
              body: 'Match with the right specialist, trigger instant emergency 112 / specialist help, or track recovery.',
            },
          ].map((item) => (
            <div key={item.step} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700">
              <div className="text-xs font-extrabold text-teal-600 dark:text-teal-400 mb-1">
                STEP {item.step}
              </div>
              <h3 className="font-bold text-base mb-1.5">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 & 6. Mental Wellness + Rural Healthcare Accessibility */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-slate-900 border border-emerald-200 dark:border-emerald-900 p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
            <Gamepad2 className="w-5 h-5" />
            Mental Wellness & Recovery Mind Games
          </div>
          <h2 className="text-xl font-bold">Calm Your Mind, Track Your Recovery</h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Private mood tracking, 2-minute guided breathing, cognitive recovery Mind Games with a
            live Recovery Scorecard, and direct access to India’s 24/7 Tele-MANAS helpline (14416).
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/mental-wellness"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
            >
              Open Wellness Center
            </Link>
            <a
              href="tel:14416"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm font-bold"
            >
              <PhoneCall className="w-4 h-4" /> Call Tele-MANAS 14416
            </a>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-sky-50 to-cyan-50 dark:from-sky-950/40 dark:to-slate-900 border border-sky-200 dark:border-sky-900 p-6 space-y-4">
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 font-bold text-sm">
            <WifiOff className="w-5 h-5" />
            Rural & Low-Internet Accessibility
          </div>
          <h2 className="text-xl font-bold">Built for Villages, Remote Areas & Blind Users</h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Switch on Low-Internet Mode for a fast text-first layout with offline-cached first aid,
            emergency numbers, remote medicine home delivery requests, and voice-guided navigation.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={toggleLowDataMode}
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
            >
              {lowDataMode ? 'Disable Low-Internet Mode' : 'Enable Low-Internet Mode'}
            </button>
            <Link
              to="/medicines"
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-200 text-sm font-bold"
            >
              Rural Medicine Delivery
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Health Reels & Awareness Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <Film className="w-6 h-6 text-teal-600" />
            Short Health Reels & Awareness
          </h2>
          <Link to="/awareness" className="text-sm font-bold text-teal-600 hover:underline">
            Explore All Reels & Guides →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HEALTH_REELS.map((reel) => (
            <Link
              key={reel.id}
              to="/awareness"
              className={`rounded-2xl bg-gradient-to-br ${reel.gradient} text-white p-5 shadow-sm hover:shadow-lg transition flex flex-col justify-between min-h-[180px]`}
            >
              <span className="inline-block self-start px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
                {reel.category} • {reel.durationSec}s Reel
              </span>
              <div>
                <h3 className="font-bold text-base leading-snug">{reel.title}</h3>
                <p className="text-xs text-white/85 mt-1">{reel.titleHi}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {AWARENESS_ARTICLES.slice(0, 3).map((art) => (
            <Link
              key={art.id}
              to="/awareness"
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 hover:border-teal-400 transition"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400 mb-1">
                <HeartPulse className="w-4 h-4" />
                {art.category}
              </div>
              <h3 className="font-bold text-sm">{art.titleEn}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                {art.summaryEn}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
