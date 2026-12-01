import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Siren,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askSaathiLiveAi, matchSpecialtyFromConcern } from '../utils/saathiAiEngine';
import {
  createSpeechRecognition,
  isTtsSupported,
  isVoiceInputSupported,
  speakText,
  stopSpeaking,
} from '../utils/speech';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  hindiSummary?: string;
  urgency?: 'normal' | 'caution' | 'emergency' | 'mental-crisis';
  suggestedRoute?: string;
  suggestedActionLabel?: string;
  isLive?: boolean;
}

const SUGGESTED_QUESTIONS = [
  'Why am I having a headache?',
  'How can I improve my sleep?',
  'What should I eat to stay healthy?',
  'How can I manage stress?',
  'When should I visit a doctor?',
];

export const AiAgentPage: React.FC = () => {
  const { language, t, activeMember } = useApp();
  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: t.aiGreeting,
      hindiSummary:
        'मैं साथी AI हूं — सामान्य स्वास्थ्य शिक्षा, लक्षणों की समझ और डॉक्टर तैयारी के लिए (निदान नहीं करता)।',
      urgency: 'normal',
    },
  ]);

  const [input, setInput] = useState(initialQ);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);

  // AI Health Navigator State
  const [navConcern, setNavConcern] = useState('');
  const [navDuration, setNavDuration] = useState('1-2 days');
  const [navSeverity, setNavSeverity] = useState<'mild' | 'moderate' | 'severe'>('mild');
  const [navSubmitted, setNavSubmitted] = useState(false);

  // Pre-Consultation AI Health Summary
  const [summaryNotes, setSummaryNotes] = useState('');
  const [summaryQuestions, setSummaryQuestions] = useState(
    '1. What tests do I need?\n2. Are there lifestyle changes I should follow?'
  );
  const [generatedSummary, setGeneratedSummary] = useState('');
  const [summaryReviewed, setSummaryReviewed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialQ) {
      handleSend(initialQ);
      setInput('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || thinking) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setThinking(true);

    const reply = await askSaathiLiveAi({
      message: query,
      language,
      mode: 'health',
      patientContext: `Active profile: ${activeMember.name}, Age ${activeMember.age}`,
    });

    const aiMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      hindiSummary: reply.isLive ? undefined : reply.hindiSummary,
      urgency: reply.urgency,
      suggestedRoute: reply.suggestedRoute,
      suggestedActionLabel: reply.suggestedActionLabel,
      isLive: reply.isLive,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setThinking(false);
    if (autoSpeak) {
      speakText(reply.text, language);
    }
  };

  const toggleVoiceListen = () => {
    const rec = createSpeechRecognition(language);
    if (!rec) return;
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript) {
        handleSend(transcript);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const navMatch = matchSpecialtyFromConcern(navConcern || 'general');

  const generatePreVisitSummary = () => {
    const text = `SARVA CARE — PRE-CONSULTATION HEALTH SUMMARY (USER-REVIEWED)
Patient: ${activeMember.name} (${activeMember.age} yrs, ${activeMember.gender})
Blood Group: ${activeMember.bloodGroup} | Known Allergies: ${activeMember.allergies}
Primary Concern: ${navConcern || summaryNotes || 'General checkup'}
Duration: ${navDuration} | Self-reported severity: ${navSeverity}
Additional Notes: ${summaryNotes || 'None added'}
Questions for Doctor:
${summaryQuestions}

Note: Prepared by Saathi AI educational assistant for doctor discussion. Not a medical diagnosis.`;
    setGeneratedSummary(text);
    setSummaryReviewed(false);
  };

  return (
    <div className="space-y-8">
      {/* Header & Safety Guardrail Banner */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">Saathi AI — Voice & Chat Health Companion</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                24/7 educational companion in English, Hindi & regional languages. Ask by typing or voice.
              </p>
            </div>
          </div>

          {isTtsSupported() && (
            <button
              type="button"
              onClick={() => {
                if (autoSpeak) stopSpeaking();
                setAutoSpeak((v) => !v);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                autoSpeak
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {autoSpeak ? 'AI Talks Back: ON' : 'AI Talks Back: OFF'}
            </button>
          )}
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Important Medical Safety Notice:</strong> Saathi AI is an educational demonstration
            assistant, <strong>not a doctor</strong>. It never diagnoses diseases, prescribes medicines, or
            recommends changing medication doses. For emergencies, call{' '}
            <a href="tel:112" className="font-bold underline text-red-600 dark:text-red-400">
              112
            </a>{' '}
            immediately.
          </div>
        </div>
      </div>

      {/* Main Conversational Chat + Suggested Prompts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[560px]">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 text-xs font-semibold hover:bg-teal-100 transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-teal-600 to-sky-600 text-white'
                      : m.urgency === 'emergency' || m.urgency === 'mental-crisis'
                        ? 'bg-red-50 dark:bg-red-950 border-2 border-red-500 text-red-950 dark:text-red-100'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {(m.urgency === 'emergency' || m.urgency === 'mental-crisis') && (
                    <div className="flex items-center gap-2 font-extrabold text-red-600 dark:text-red-300 mb-2">
                      <Siren className="w-5 h-5" />
                      {m.urgency === 'mental-crisis'
                        ? 'CRISIS SUPPORT — HUMAN HELP AVAILABLE NOW'
                        : 'URGENT CARE WARNING — SEEK EMERGENCY HELP'}
                    </div>
                  )}

                  <p>{m.text}</p>

                  {m.hindiSummary && (
                    <p className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                      <strong>हिन्दी सारांश:</strong> {m.hindiSummary}
                    </p>
                  )}

                  {m.role === 'assistant' && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          m.isLive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {m.isLive ? 'Live Gemini AI' : 'Local Safety / Demo'}
                      </span>
                      {isTtsSupported() && (
                        <button
                          type="button"
                          onClick={() => speakText(m.text, language)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-teal-600" /> Listen
                        </button>
                      )}
                      {m.urgency === 'emergency' && (
                        <a
                          href="tel:112"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Call 112 Now
                        </a>
                      )}
                      {m.urgency === 'mental-crisis' && (
                        <a
                          href="tel:14416"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Call Tele-MANAS 14416
                        </a>
                      )}
                      {m.suggestedRoute && m.suggestedActionLabel && (
                        <Link
                          to={m.suggestedRoute}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700"
                        >
                          {m.suggestedActionLabel}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex justify-start">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 animate-pulse">
                  Saathi AI is thinking...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            {isVoiceInputSupported() ? (
              <button
                type="button"
                onClick={toggleVoiceListen}
                aria-label="Speak your question"
                className={`p-3 rounded-2xl border transition cursor-pointer ${
                  listening
                    ? 'bg-red-600 text-white border-red-600 animate-pulse'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-teal-600" />}
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 px-2">Voice mic unsupported in this browser</span>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English or Hindi (e.g., Why am I having a headache?)..."
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>

        {/* AI Health Navigator */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-bold">
            <Sparkles className="w-5 h-5" />
            <h2>AI Health Navigator</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Concern → Basic Info → Urgency Check → Doctor Specialty → Nearby Care → Follow-up.
          </p>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">1. Describe your concern</label>
              <input
                type="text"
                value={navConcern}
                onChange={(e) => {
                  setNavConcern(e.target.value);
                  setNavSubmitted(false);
                }}
                placeholder="e.g., knee pain, skin rash, sleep trouble"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">2. Duration</label>
              <select
                value={navDuration}
                onChange={(e) => setNavDuration(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option>Started today</option>
                <option>1-2 days</option>
                <option>3-7 days</option>
                <option>More than 1 week</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">3. How urgent does it feel?</label>
              <div className="grid grid-cols-3 gap-2">
                {(['mild', 'moderate', 'severe'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setNavSeverity(lvl)}
                    className={`py-2 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                      navSeverity === lvl
                        ? lvl === 'severe'
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-teal-600 text-white border-teal-600'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setNavSubmitted(true)}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
            >
              Navigate Next Step
            </button>
          </div>

          {navSubmitted && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              {navSeverity === 'severe' ? (
                <div className="text-red-600 dark:text-red-300 font-bold space-y-2">
                  <p>Urgency Guidance: Severe symptoms need immediate medical attention.</p>
                  <Link
                    to="/emergency"
                    className="inline-block px-3 py-1.5 rounded-lg bg-red-600 text-white"
                  >
                    Go to Emergency SOS →
                  </Link>
                </div>
              ) : (
                <>
                  <div className="font-bold text-teal-700 dark:text-teal-300">
                    Suggested Specialty: {navMatch.specialty}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{navMatch.reason}</p>
                  <Link
                    to={`/doctors?specialty=${encodeURIComponent(navMatch.specialty)}`}
                    className="inline-block mt-1 px-3 py-1.5 rounded-lg bg-teal-600 text-white font-bold"
                  >
                    Find {navMatch.specialty} →
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pre-Consultation AI Health Summary */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-teal-600" />
          <h2 className="text-xl font-bold">Pre-Consultation AI Health Summary</h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Organize your symptoms and questions before seeing a doctor. You always review and approve
          this summary before sharing it.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Symptoms & Health Notes</label>
            <textarea
              rows={3}
              value={summaryNotes}
              onChange={(e) => setSummaryNotes(e.target.value)}
              placeholder="Write when symptoms started, triggers, or current medicines..."
              className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Questions for Your Doctor</label>
            <textarea
              rows={3}
              value={summaryQuestions}
              onChange={(e) => setSummaryQuestions(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={generatePreVisitSummary}
          className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
        >
          Generate Summary for Review
        </button>

        {generatedSummary && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
            <textarea
              rows={7}
              value={generatedSummary}
              onChange={(e) => setGeneratedSummary(e.target.value)}
              aria-label="Editable consultation summary"
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={summaryReviewed}
                  onChange={(e) => setSummaryReviewed(e.target.checked)}
                />
                I have reviewed this summary for accuracy before sharing
              </label>

              <button
                type="button"
                disabled={!summaryReviewed}
                onClick={() => {
                  navigator.clipboard?.writeText(generatedSummary);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
                  summaryReviewed
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                }`}
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Reviewed Summary'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
