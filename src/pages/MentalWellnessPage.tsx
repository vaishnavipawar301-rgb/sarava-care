import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartHandshake,
  Lock,
  Pause,
  PhoneCall,
  Play,
  RotateCcw,
  Send,
  Siren,
  Sparkles,
  Trash2,
  Wind,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MoodType } from '../types';
import { askSaathiLiveAi } from '../utils/saathiAiEngine';
import { MindGames } from '../components/MindGames';

const MOOD_OPTIONS: { type: MoodType; emoji: string; label: string }[] = [
  { type: 'happy', emoji: '😊', label: 'Happy' },
  { type: 'calm', emoji: '😌', label: 'Calm' },
  { type: 'tired', emoji: '😴', label: 'Tired' },
  { type: 'anxious', emoji: '😟', label: 'Anxious' },
  { type: 'stressed', emoji: '😣', label: 'Stressed' },
  { type: 'sad', emoji: '😔', label: 'Sad' },
];

const AFFIRMATIONS = [
  'One small calm step today is real progress.',
  'My feelings are valid, and asking for support is a strength.',
  'I deserve rest, kindness, and patience while I heal.',
  'Breathing slowly helps my body and mind settle.',
];

export const MentalWellnessPage: React.FC = () => {
  const { language, moods, addMood, journalEntries, addJournalEntry, deleteJournalEntry } =
    useApp();

  // Empathetic Companion
  const [companionInput, setCompanionInput] = useState('');
  const [crisisActive, setCrisisActive] = useState(false);
  const [companionMessages, setCompanionMessages] = useState<
    { id: string; sender: 'user' | 'ai'; text: string }[]
  >([
    {
      id: 'mw-1',
      sender: 'ai',
      text: 'Welcome to a safe, judgment-free space. How is your mind feeling today? You can share freely, try a breathing timer, or play a calming recovery game.',
    },
  ]);

  // Mood Tracker
  const [moodNote, setMoodNote] = useState('');

  // Journal
  const [journalText, setJournalText] = useState('');

  // Breathing 2-Min Timer (120s)
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(120);

  // Meditation 5-Min Timer (300s)
  const [medRunning, setMedRunning] = useState(false);
  const [medSeconds, setMedSeconds] = useState(300);

  const [affirmationIdx, setAffirmationIdx] = useState(0);

  useEffect(() => {
    if (!breathRunning) return;
    const id = setInterval(() => {
      setBreathSeconds((s) => {
        if (s <= 1) {
          setBreathRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [breathRunning]);

  useEffect(() => {
    if (!medRunning) return;
    const id = setInterval(() => {
      setMedSeconds((s) => {
        if (s <= 1) {
          setMedRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [medRunning]);

  const breathPhase =
    breathSeconds % 12 >= 8 ? 'Inhale Slowly (4s)' : breathSeconds % 12 >= 4 ? 'Hold Gently (4s)' : 'Exhale Softly (4s)';

  const handleCompanionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companionInput.trim()) return;
    const text = companionInput.trim();
    setCompanionMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text }]);
    setCompanionInput('');
    const reply = await askSaathiLiveAi({ message: text, language, mode: 'mental' });
    if (reply.urgency === 'mental-crisis') {
      setCrisisActive(true);
    }
    setCompanionMessages((prev) => [
      ...prev,
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: reply.text },
    ]);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-8">
      {/* Header + Tele-MANAS 14416 */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            Mental Wellness & Recovery Center
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-teal-600" />
            Private on your device. Mood records and journals are never judged or shared publicly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href="tel:14416"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow"
          >
            <PhoneCall className="w-4 h-4" /> Call Tele-MANAS: 14416 (24/7)
          </a>
          <Link
            to="/doctors?specialty=Psychiatrist"
            className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Find Psychiatrist
          </Link>
        </div>
      </div>

      {/* Crisis Override Banner */}
      {crisisActive && (
        <div
          role="alert"
          className="rounded-3xl bg-red-600 text-white p-6 shadow-xl space-y-3"
        >
          <div className="flex items-center gap-2 text-lg font-extrabold">
            <Siren className="w-6 h-6" />
            Immediate Human Support Is Here For You
          </div>
          <p className="text-sm text-red-50">
            Routine wellness exercises have been paused because your safety comes first. Please do
            not face this alone — reach out to trained counselors or emergency responders right now.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="tel:14416"
              className="px-5 py-3 rounded-2xl bg-white text-red-700 font-extrabold text-sm"
            >
              Call Tele-MANAS 14416 (Free 24/7)
            </a>
            <a
              href="tel:112"
              className="px-5 py-3 rounded-2xl bg-red-900 text-white font-extrabold text-sm"
            >
              Call Emergency 112
            </a>
          </div>
        </div>
      )}

      {/* Companion + Mood Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Companion */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col h-[430px]">
          <div className="flex items-center gap-2 font-bold text-base pb-3 border-b border-slate-200 dark:border-slate-800">
            <HeartHandshake className="w-5 h-5 text-emerald-600" />
            Empathetic Wellness Companion
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-3 text-sm">
            {companionMessages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                    m.sender === 'user'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleCompanionSubmit} className="pt-2 flex gap-2">
            <input
              type="text"
              value={companionInput}
              onChange={(e) => setCompanionInput(e.target.value)}
              placeholder="Share how you are feeling..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              aria-label="Send feeling"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Daily Mood Tracker + Recharts Visualization */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h2 className="font-bold text-base">Daily Mood Tracker & Weekly Visualization</h2>
          <input
            type="text"
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            placeholder="Optional short note (stays private)..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm"
          />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.type}
                type="button"
                onClick={() => {
                  addMood(m.type, moodNote.trim() || undefined);
                  setMoodNote('');
                }}
                className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-teal-950/40 flex flex-col items-center gap-1 cursor-pointer"
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-[11px] font-bold">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moods.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="dayLabel" tick={{ fontSize: 11 }} />
                <YAxis domain={[1, 5]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#0d9488"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mind Games & Recovery Scorecard */}
      <MindGames />

      {/* Breathing Timer, Meditation Timer, Affirmations & Private Journal */}
      {!crisisActive && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 2-Min Breathing */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm text-center space-y-4">
            <h3 className="font-bold text-base flex items-center justify-center gap-2">
              <Wind className="w-5 h-5 text-sky-600" />
              2-Minute Breathing Exercise
            </h3>
            <div className="py-4 flex flex-col items-center">
              <div
                className={`w-28 h-28 rounded-full bg-gradient-to-br from-teal-400 to-sky-500 text-white flex items-center justify-center font-extrabold text-xl shadow-lg ${
                  breathRunning ? 'breathe-anim' : ''
                }`}
              >
                {formatTimer(breathSeconds)}
              </div>
              <p className="mt-3 text-xs font-bold text-teal-700 dark:text-teal-300">
                {breathRunning ? breathPhase : 'Press Start to pace your breath'}
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setBreathRunning((r) => !r)}
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                {breathRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {breathRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBreathRunning(false);
                  setBreathSeconds(120);
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* 5-Min Guided Meditation + Affirmations */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-base">5-Minute Guided Meditation</h3>
            <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-center space-y-2">
              <div className="text-3xl font-extrabold text-sky-700 dark:text-sky-300">
                {formatTimer(medSeconds)}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Sit comfortably, relax your shoulders, and notice sounds around you without judgment.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMedRunning((r) => !r)}
                  className="px-4 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                >
                  {medRunning ? 'Pause' : 'Start Meditation'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMedRunning(false);
                    setMedSeconds(300);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-2">
              <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                Positive Daily Affirmation
              </div>
              <p className="text-xs font-semibold italic">“{AFFIRMATIONS[affirmationIdx]}”</p>
              <button
                type="button"
                onClick={() => setAffirmationIdx((i) => (i + 1) % AFFIRMATIONS.length)}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
              >
                Next Affirmation
              </button>
            </div>
          </div>

          {/* Private Journal */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-teal-600" />
              Private Reflections Journal
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!journalText.trim()) return;
                addJournalEntry(journalText.trim());
                setJournalText('');
              }}
              className="space-y-2"
            >
              <textarea
                rows={3}
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                placeholder="Write freely — saved only in your browser..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
              >
                Save Private Entry
              </button>
            </form>

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {journalEntries.map((j) => (
                <div
                  key={j.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="text-[10px] text-slate-400">{j.createdAt}</div>
                    <p>{j.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteJournalEntry(j.id)}
                    aria-label="Delete journal entry"
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
