import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BedDouble,
  Bot,
  Eye,
  FileHeart,
  Flag,
  Globe,
  HeartPulse,
  Home,
  Menu,
  Moon,
  PhoneCall,
  Pill,
  Search,
  Siren,
  Sparkles,
  Stethoscope,
  Sun,
  UserCircle,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../data/translations';
import { SarvaLogo } from './SarvaLogo';
import { FloatingSaathiBot } from './FloatingSaathiBot';
import { speakText, stopSpeaking } from '../utils/speech';
import { LanguageCode } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    t,
    language,
    setLanguage,
    darkMode,
    toggleDarkMode,
    lowDataMode,
    toggleLowDataMode,
    elderlyMode,
    toggleElderlyMode,
    blindMode,
    toggleBlindMode,
    announceIfBlind,
    isOnline,
    familyMembers,
    activeMember,
    setActiveMemberId,
  } = useApp();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { to: '/', label: t.navHome, icon: Home },
    { to: '/patient-dashboard', label: 'Patient Care & Beds', icon: BedDouble },
    { to: '/ai-agent', label: t.navAi, icon: Bot },
    { to: '/doctors', label: t.navDoctors, icon: Stethoscope },
    { to: '/mental-wellness', label: t.navMental, icon: Sparkles },
    { to: '/emergency', label: t.navEmergency, icon: Siren, danger: true },
    { to: '/medicines', label: t.navMedicine, icon: Pill },
    { to: '/records', label: t.navRecords, icon: FileHeart },
    { to: '/awareness', label: t.navAwareness, icon: HeartPulse },
    { to: '/profile', label: t.navProfile, icon: UserCircle },
  ];

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headerQuery.trim()) return;
    const q = headerQuery.toLowerCase();
    if (q.includes('doctor') || q.includes('hospital') || q.includes('clinic')) {
      navigate(`/doctors?q=${encodeURIComponent(headerQuery)}`);
    } else if (q.includes('med') || q.includes('tablet') || q.includes('pill') || q.includes('delivery')) {
      navigate(`/medicines?q=${encodeURIComponent(headerQuery)}`);
    } else if (q.includes('sos') || q.includes('emergency') || q.includes('112') || q.includes('ambulance')) {
      navigate('/emergency');
    } else {
      navigate(`/ai-agent?q=${encodeURIComponent(headerQuery)}`);
    }
    setHeaderQuery('');
  };

  const readCurrentPageSummary = () => {
    const main = document.getElementById('main-content');
    const text = main?.innerText?.slice(0, 500) || `${t.brandName}. ${t.heroTitle}`;
    speakText(text, language);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Skip link for screen readers / blind users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-teal-700 focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>

      {/* Offline / Low-Data Banner */}
      {(!isOnline || lowDataMode) && (
        <div
          role="status"
          className="bg-emerald-900 text-emerald-50 text-xs sm:text-sm px-4 py-1.5 flex flex-wrap items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2 font-medium">
            <WifiOff className="w-4 h-4 shrink-0" />
            {!isOnline
              ? 'Offline Mode Active — Saved health guides, QR Health ID & emergency numbers (112, 108, 14416) remain accessible.'
              : 'Rural Low-Internet Mode Active — Text-first fast interface with reduced media & cached guides.'}
          </span>
          <a href="tel:112" className="underline font-bold text-amber-300">
            Emergency 112
          </a>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-3 sm:px-6 h-16">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <NavLink
              to="/"
              onClick={() => announceIfBlind(t.navHome)}
              className="focus:outline-none"
            >
              <SarvaLogo />
            </NavLink>
          </div>

          {/* Search bar */}
          <form onSubmit={handleHeaderSearch} className="hidden md:flex flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </form>

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Emergency Flag Button */}
            <button
              type="button"
              onClick={() => {
                announceIfBlind('Opening Emergency SOS Center');
                navigate('/emergency');
              }}
              aria-label="Emergency Flag SOS"
              title="Emergency Flag — Instant SOS & Doctor Connectivity"
              className="sos-pulse flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
            >
              <Flag className="w-4 h-4 fill-white" />
              <span className="hidden sm:inline">{t.emergencyFlag}</span>
              <span className="sm:hidden">SOS</span>
            </button>

            {/* Regional Language Selector */}
            <div className="relative flex items-center">
              <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400 absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Select Regional Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="pl-8 pr-2 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Low Internet Mode */}
            <button
              type="button"
              onClick={toggleLowDataMode}
              aria-pressed={lowDataMode}
              title={t.lowDataMode}
              className={`hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                lowDataMode
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Wifi className="w-4 h-4" />
              <span className="hidden xl:inline">{t.lowDataMode}</span>
            </button>

            {/* Blind / Voice Assist Mode */}
            <button
              type="button"
              onClick={toggleBlindMode}
              aria-pressed={blindMode}
              title={t.blindMode}
              className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                blindMode
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden xl:inline">{t.blindMode}</span>
            </button>

            {/* Dark Mode */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle Light or Dark Mode"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </div>

        {/* Blind / Voice Accessibility Action Strip */}
        {blindMode && (
          <div className="bg-amber-100 dark:bg-amber-950 border-t border-amber-300 dark:border-amber-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-semibold text-amber-950 dark:text-amber-100 flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              Blind & Low-Vision Voice Mode Active (High Contrast + Spoken Navigation)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={readCurrentPageSummary}
                className="px-3 py-1 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Read Page Aloud
              </button>
              <button
                type="button"
                onClick={stopSpeaking}
                className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <VolumeX className="w-3.5 h-3.5" /> Stop Voice
              </button>
            </div>
          </div>
        )}
      </header>

      <div className="flex flex-1">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            mobileNavOpen ? 'fixed inset-y-0 left-0 z-40 w-72 shadow-2xl' : 'hidden'
          } lg:static lg:block lg:w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col`}
        >
          <div className="p-4 flex flex-col gap-4 h-full">
            {/* Mobile Close */}
            <div className="flex items-center justify-between lg:hidden">
              <SarvaLogo />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active Family Member Switcher */}
            <div className="p-3 rounded-2xl bg-gradient-to-br from-teal-50 to-sky-50 dark:from-slate-800 dark:to-slate-800 border border-teal-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300 mb-1.5">
                <Users className="w-3.5 h-3.5" />
                Active Family Profile
              </div>
              <select
                aria-label="Switch Family Profile"
                value={activeMember.id}
                onChange={(e) => setActiveMemberId(e.target.value)}
                className="w-full text-sm font-semibold rounded-xl px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700"
              >
                {familyMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.relation})
                  </option>
                ))}
              </select>
            </div>

            {/* Nav Links */}
            <nav aria-label="Primary Navigation" className="flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      setMobileNavOpen(false);
                      announceIfBlind(`Opened ${item.label}`);
                    }}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? item.danger
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'bg-gradient-to-r from-teal-600 to-sky-600 text-white shadow-sm'
                        : item.danger
                          ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Quick Accessibility & Demo Controls */}
            <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={toggleElderlyMode}
                aria-pressed={elderlyMode}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  elderlyMode
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  {t.elderlyMode}
                </span>
                <span>{elderlyMode ? 'ON' : 'OFF'}</span>
              </button>

              <a
                href="tel:112"
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-xs font-bold hover:bg-red-100"
              >
                <PhoneCall className="w-4 h-4" />
                Call 112 (Emergency)
              </a>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Transparent Demo Disclaimer Banner */}
          <div className="bg-sky-50 dark:bg-slate-900 border-b border-sky-100 dark:border-slate-800 px-4 sm:px-6 py-2 text-xs text-sky-900 dark:text-sky-200 flex items-center justify-between gap-2">
            <span>{t.demoNotice}</span>
            <span className="hidden md:inline font-semibold text-teal-700 dark:text-teal-300 shrink-0">
              Tele-MANAS: 14416 • Emergency: 112
            </span>
          </div>

          <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>

          {/* Footer */}
          <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 py-6 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <SarvaLogo />
                <p className="mt-2 text-xs leading-relaxed">
                  Accessible AI-assisted health education, doctor discovery, mental wellness, and
                  low-internet rural care. Educational demonstration prototype — not a substitute for
                  licensed medical care.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">Emergency Helplines (India)</h3>
                <ul className="space-y-1 text-xs">
                  <li>
                    National Emergency: <a href="tel:112" className="font-bold text-red-600 underline">112</a>
                  </li>
                  <li>
                    Ambulance Services: <a href="tel:108" className="font-bold text-red-600 underline">108</a>
                  </li>
                  <li>
                    Tele-MANAS Mental Health: <a href="tel:14416" className="font-bold text-teal-600 underline">14416</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">Trust, Privacy & Contact</h3>
                <ul className="space-y-1 text-xs">
                  <li>
                    <NavLink to="/profile" className="hover:underline text-teal-600 dark:text-teal-400">
                      Privacy Policy & Consent Controls
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/profile" className="hover:underline text-teal-600 dark:text-teal-400">
                      Terms of Use & Data Deletion
                    </NavLink>
                  </li>
                  <li>Support (Demo): care@sarvacare.example</li>
                </ul>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Floating Saathi AI Chatbot */}
      <FloatingSaathiBot />
    </div>
  );
};
