import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Shield,
  Trash2,
  UserCircle,
  UserPlus,
  Users,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const {
    user,
    loginDemo,
    loginUser,
    logoutUser,
    familyMembers,
    activeMember,
    setActiveMemberId,
    addFamilyMember,
    blindMode,
    toggleBlindMode,
    elderlyMode,
    toggleElderlyMode,
    lowDataMode,
    toggleLowDataMode,
    deleteAllPersonalData,
  } = useApp();

  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(true);
  const [authMessage, setAuthMessage] = useState('');

  // Add family member state
  const [fmName, setFmName] = useState('');
  const [fmRelation, setFmRelation] = useState('Parent');
  const [fmAge, setFmAge] = useState(45);
  const [fmBlood, setFmBlood] = useState('O+');
  const [fmConsent, setFmConsent] = useState(false);

  const [deletedBanner, setDeletedBanner] = useState(false);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authTab === 'forgot') {
      setAuthMessage(
        `Password reset instructions simulated for ${email || 'your email'} (Demo Auth — no external email sent).`
      );
      return;
    }
    if (!consent) {
      setAuthMessage('Please accept the privacy consent before proceeding.');
      return;
    }
    if (!email.trim() || password.length < 6) {
      setAuthMessage('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    // Passwords are never stored in plain text in localStorage
    loginUser(name.trim() || email.split('@')[0], email.trim());
    setPassword('');
    setAuthMessage('Signed in successfully (local session without plain-text password storage).');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <UserCircle className="w-6 h-6 text-teal-600" />
            My Profile, Family Accounts, Accessibility & Privacy
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage authentication, family profiles, Blind Voice Assist, Elderly UI, Low-Internet mode,
            and data deletion.
          </p>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="text-right text-xs">
              <div className="font-bold text-sm">{user.name}</div>
              <div className="text-slate-500">{user.email}</div>
            </div>
            <button
              type="button"
              onClick={logoutUser}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={loginDemo}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
          >
            1-Click Demo Login (Judges / Testing)
          </button>
        )}
      </div>

      {/* Authentication + Accessibility Hubs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Login / Sign Up / Forgot Password */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Lock className="w-5 h-5 text-teal-600" />
              Account Access
            </h2>
            <div className="flex gap-1.5 text-xs">
              {(['login', 'signup', 'forgot'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setAuthTab(tab);
                    setAuthMessage('');
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold capitalize cursor-pointer ${
                    authTab === tab
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab === 'forgot' ? 'Reset' : tab}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3 text-sm">
            {authTab === 'signup' && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            {authTab !== 'forgot' && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars — never stored in plain text)"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            )}
            {authTab !== 'forgot' && (
              <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5"
                />
                I consent to Sarva Care handling my local demonstration profile according to the
                privacy policy below.
              </label>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {authTab === 'login' && <LogIn className="w-4 h-4" />}
              {authTab === 'signup' && <UserPlus className="w-4 h-4" />}
              {authTab === 'forgot' && <KeyRound className="w-4 h-4" />}
              {authTab === 'login'
                ? 'Login'
                : authTab === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link (Demo)'}
            </button>
          </form>

          {authMessage && (
            <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-xs text-teal-800 dark:text-teal-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {authMessage}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">Testing for Hackathon Judges?</span>
            <button
              type="button"
              onClick={loginDemo}
              className="font-bold text-sky-600 hover:underline cursor-pointer"
            >
              Load Demo Account (Aarav Sharma)
            </button>
          </div>
        </div>

        {/* Blind, Elderly & Rural Modes */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Eye className="w-5 h-5 text-amber-500" />
            Accessibility & Low-Internet Controls
          </h2>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm">Blind & Low-Vision Voice Assist</div>
                <p className="text-xs text-slate-500">
                  High contrast + spoken navigation announcements + Read Page Aloud controls.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleBlindMode}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  blindMode ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {blindMode ? 'Active' : 'Enable'}
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm">Elderly Care Large-Font UI</div>
                <p className="text-xs text-slate-500">
                  Increases text scale and button touch targets across every screen.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleElderlyMode}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  elderlyMode ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {elderlyMode ? 'Active' : 'Enable'}
              </button>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <WifiOff className="w-4 h-4 text-emerald-600" /> Rural Low-Internet Mode
                </div>
                <p className="text-xs text-slate-500">
                  Reduces embeds/animations and relies on offline-cached guides and local storage.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleLowDataMode}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  lowDataMode ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {lowDataMode ? 'Active' : 'Enable'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Family Health Profiles */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-teal-600" />
          Family Health Profiles (Switch or Add With Consent)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {familyMembers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveMemberId(m.id)}
              className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                activeMember.id === m.id
                  ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-teal-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{m.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border">
                  {m.relation}
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Age {m.age} • Blood: {m.bloodGroup} • {m.abhaDemoId}
              </div>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!fmConsent || !fmName.trim()) return;
            addFamilyMember({
              name: fmName.trim(),
              relation: fmRelation,
              age: fmAge,
              gender: 'Other',
              bloodGroup: fmBlood,
              allergies: 'None reported',
              conditions: 'General wellness',
              emergencyContactName: activeMember.name,
              emergencyContactPhone: '+91 98000 00000',
              isElderly: fmAge >= 60,
            });
            setFmName('');
            setFmConsent(false);
          }}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3"
        >
          <div className="text-xs font-bold">Add Family Member Profile</div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-sm">
            <input
              type="text"
              value={fmName}
              onChange={(e) => setFmName(e.target.value)}
              placeholder="Family member name"
              required
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="text"
              value={fmRelation}
              onChange={(e) => setFmRelation(e.target.value)}
              placeholder="Relation"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="number"
              min={1}
              max={110}
              value={fmAge}
              onChange={(e) => setFmAge(Number(e.target.value) || 30)}
              placeholder="Age"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <select
              value={fmBlood}
              onChange={(e) => setFmBlood(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={fmConsent}
                onChange={(e) => setFmConsent(e.target.checked)}
              />
              I have this family member’s permission (or legal guardianship) to create their profile.
            </label>
            <button
              type="submit"
              disabled={!fmConsent}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${
                fmConsent
                  ? 'bg-teal-600 text-white hover:bg-teal-700 cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Plus className="w-4 h-4" /> Add Family Member
            </button>
          </div>
        </form>
      </section>

      {/* Privacy Policy, Terms & Data Deletion */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Shield className="w-5 h-5 text-teal-600" />
          Privacy Policy, Terms of Use & Personal Data Deletion
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Privacy Policy</h3>
            <p>
              Sarva Care stores demonstration records, moods, and journals locally in your browser.
              Passwords are never persisted in plain text, no API keys are exposed in frontend
              bundles, and sensitive uploads require explicit user consent.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Terms & Real vs Demo Disclosure
            </h3>
            <p>
              Browser features (Web Speech voice, GPS location, QR generation, offline cache,
              Recharts, OpenStreetMap links, tel: emergency dialing) run natively. Doctor bookings,
              ambulances, medicine stock, and AI responses run in local Demonstration Mode.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              deleteAllPersonalData();
              setDeletedBanner(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Delete All Personal Records & History
          </button>
          {deletedBanner && (
            <span className="text-xs font-bold text-emerald-600">
              All locally saved records, moods, journals, appointments, and reminders have been cleared.
            </span>
          )}
        </div>
      </section>
    </div>
  );
};
