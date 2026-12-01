import React, { useState } from 'react';
import { Bot, MessageCircle, Mic, Send, Siren, Volume2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { askSaathiLiveAi } from '../utils/saathiAiEngine';
import { createSpeechRecognition, isVoiceInputSupported, speakText } from '../utils/speech';

interface BotMsg {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  urgency?: 'normal' | 'caution' | 'emergency' | 'mental-crisis';
  route?: string;
  actionLabel?: string;
}

export const FloatingSaathiBot: React.FC = () => {
  const { language, t } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<BotMsg[]>([
    {
      id: 'init',
      sender: 'ai',
      text: t.aiGreeting,
      urgency: 'normal',
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: query }]);
    setInput('');
    const reply = await askSaathiLiveAi({ message: query, language, mode: 'health' });
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now() + 1}`,
        sender: 'ai',
        text: reply.text,
        urgency: reply.urgency,
        route: reply.suggestedRoute,
        actionLabel: reply.suggestedActionLabel,
      },
    ]);
  };

  const handleVoice = () => {
    const rec = createSpeechRecognition(language);
    if (!rec) return;
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript) {
        sendMessage(transcript);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Saathi AI Chatbot"
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-teal-600 to-sky-600 text-white font-bold shadow-lg hover:shadow-xl transition cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline">Saathi AI Chat</span>
        </button>
      ) : (
        <div className="w-[340px] sm:w-[380px] h-[470px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-teal-600 to-sky-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <div>
                <div className="text-sm font-bold">Saathi AI Companion</div>
                <div className="text-[11px] text-teal-100">Educational Guide • Voice Ready</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs sm:text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-teal-600 text-white'
                      : m.urgency === 'emergency' || m.urgency === 'mental-crisis'
                        ? 'bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-100'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {(m.urgency === 'emergency' || m.urgency === 'mental-crisis') && (
                    <div className="flex items-center gap-1 font-bold text-red-600 dark:text-red-300 mb-1">
                      <Siren className="w-4 h-4" /> Urgent Care Notice
                    </div>
                  )}
                  <p>{m.text}</p>
                  {m.sender === 'ai' && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(m.text, language)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Listen
                      </button>
                      {m.route && m.actionLabel && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            navigate(m.route!);
                          }}
                          className="px-2 py-0.5 rounded-md bg-teal-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          {m.actionLabel}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5"
          >
            {isVoiceInputSupported() && (
              <button
                type="button"
                onClick={handleVoice}
                aria-label="Voice input"
                className={`p-2 rounded-xl border cursor-pointer ${
                  listening
                    ? 'bg-red-600 text-white border-red-600'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Saathi AI..."
              className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
