import React, { useMemo, useState } from 'react';
import { Award, Brain, Gamepad2, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';

const MEMORY_SYMBOLS = ['🌿', '☀️', '💧', '🪷', '🕊️', '🍎'];

interface CardItem {
  uid: number;
  symbol: string;
  matched: boolean;
}

function buildShuffledDeck(): CardItem[] {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((symbol, idx) => ({ uid: idx, symbol, matched: false }));
}

const STROOP_ITEMS = [
  { word: 'CALM', ink: 'text-teal-600', colorName: 'Teal' },
  { word: 'PEACE', ink: 'text-sky-600', colorName: 'Blue' },
  { word: 'HOPE', ink: 'text-emerald-600', colorName: 'Green' },
  { word: 'REST', ink: 'text-amber-600', colorName: 'Amber' },
];

export const MindGames: React.FC = () => {
  const { gameScores, addGameScore } = useApp();
  const [activeGame, setActiveGame] = useState<'memory' | 'stroop'>('memory');

  // Game 1: Memory Match
  const [cards, setCards] = useState<CardItem[]>(() => buildShuffledDeck());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [memoryDone, setMemoryDone] = useState(false);

  // Game 2: Calm Focus Color-Word Match
  const [stroopRound, setStroopRound] = useState(0);
  const [stroopCorrect, setStroopCorrect] = useState(0);
  const [stroopPromptIdx, setStroopPromptIdx] = useState(0);
  const [stroopWordIdx, setStroopWordIdx] = useState(1);
  const [stroopFinished, setStroopFinished] = useState(false);

  const totalRecoveryPoints = useMemo(
    () => gameScores.reduce((acc, g) => acc + g.score, 0),
    [gameScores]
  );
  const totalCalmMinutes = useMemo(
    () => gameScores.reduce((acc, g) => acc + g.calmMinutes, 0),
    [gameScores]
  );
  const avgAccuracy = useMemo(() => {
    if (gameScores.length === 0) return 0;
    return Math.round(gameScores.reduce((acc, g) => acc + g.accuracyPct, 0) / gameScores.length);
  }, [gameScores]);

  const handleCardFlip = (idx: number) => {
    if (memoryDone || flippedIndices.includes(idx) || cards[idx].matched || flippedIndices.length === 2) {
      return;
    }
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = nextFlipped;
      if (cards[a].symbol === cards[b].symbol) {
        const updated = cards.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setCards(updated);
        setFlippedIndices([]);
        if (updated.every((c) => c.matched)) {
          setMemoryDone(true);
          const accuracy = Math.min(100, Math.max(55, Math.round((6 / nextMoves) * 100)));
          const score = Math.min(100, 50 + Math.round(accuracy / 2));
          addGameScore({
            gameName: 'Mindful Memory Match',
            score,
            accuracyPct: accuracy,
            calmMinutes: 3,
          });
        }
      } else {
        setTimeout(() => setFlippedIndices([]), 650);
      }
    }
  };

  const resetMemory = () => {
    setCards(buildShuffledDeck());
    setFlippedIndices([]);
    setMoves(0);
    setMemoryDone(false);
  };

  const pickNextStroop = (nextRound: number, nextCorrect: number) => {
    if (nextRound >= 8) {
      setStroopFinished(true);
      const acc = Math.round((nextCorrect / 8) * 100);
      addGameScore({
        gameName: 'Calm Focus Stroop',
        score: Math.max(40, acc),
        accuracyPct: acc,
        calmMinutes: 2,
      });
    } else {
      setStroopRound(nextRound);
      setStroopPromptIdx(Math.floor(Math.random() * STROOP_ITEMS.length));
      setStroopWordIdx(Math.floor(Math.random() * STROOP_ITEMS.length));
    }
  };

  const handleStroopAnswer = (chosenColorName: string) => {
    if (stroopFinished) return;
    const isRight = chosenColorName === STROOP_ITEMS[stroopPromptIdx].colorName;
    const nextCorrect = isRight ? stroopCorrect + 1 : stroopCorrect;
    setStroopCorrect(nextCorrect);
    pickNextStroop(stroopRound + 1, nextCorrect);
  };

  const resetStroop = () => {
    setStroopRound(0);
    setStroopCorrect(0);
    setStroopFinished(false);
    setStroopPromptIdx(0);
    setStroopWordIdx(2);
  };

  return (
    <div className="space-y-6">
      {/* Recovery Scorecard */}
      <div className="rounded-3xl bg-gradient-to-br from-teal-700 via-sky-700 to-emerald-700 text-white p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-300" />
            <div>
              <h3 className="text-xl font-extrabold">Recovery & Cognitive Wellness Scorecard</h3>
              <p className="text-xs text-teal-100">
                Gentle focus games designed to soothe anxiety, train working memory, and track recovery consistency.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
            {gameScores.length} Sessions Completed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur">
            <div className="text-xs text-teal-100">Recovery Points</div>
            <div className="text-2xl font-extrabold">{totalRecoveryPoints} pts</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur">
            <div className="text-xs text-teal-100">Focus Accuracy</div>
            <div className="text-2xl font-extrabold">{avgAccuracy}%</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur">
            <div className="text-xs text-teal-100">Calm Activity Time</div>
            <div className="text-2xl font-extrabold">{totalCalmMinutes} mins</div>
          </div>
        </div>
      </div>

      {/* Game Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveGame('memory')}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  activeGame === 'memory'
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Brain className="w-4 h-4" /> Mindful Memory Match
              </button>
              <button
                type="button"
                onClick={() => setActiveGame('stroop')}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  activeGame === 'stroop'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Gamepad2 className="w-4 h-4" /> Calm Focus Color Match
              </button>
            </div>
          </div>

          {activeGame === 'memory' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span>Match all 6 calming nature pairs at your own pace. Moves: <strong>{moves}</strong></span>
                <button
                  type="button"
                  onClick={resetMemory}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restart
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
                {cards.map((card, idx) => {
                  const isOpen = card.matched || flippedIndices.includes(idx);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleCardFlip(idx)}
                      aria-label={isOpen ? card.symbol : `Hidden card ${idx + 1}`}
                      className={`h-20 rounded-2xl text-2xl font-bold border-2 transition cursor-pointer flex items-center justify-center ${
                        card.matched
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400'
                          : isOpen
                            ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                      }`}
                    >
                      {isOpen ? card.symbol : '✦'}
                    </button>
                  );
                })}
              </div>

              {memoryDone && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 text-sm font-semibold text-emerald-900 dark:text-emerald-100 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Great focus! Completed in {moves} moves — added to your Recovery Scorecard.
                  </span>
                  <button
                    type="button"
                    onClick={resetMemory}
                    className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Play Again
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5 text-center py-2">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Tap the <strong>INK COLOR</strong> of the calming word shown below (not what the word spells). Round{' '}
                {Math.min(stroopRound + 1, 8)} / 8.
              </p>

              {!stroopFinished ? (
                <>
                  <div className="py-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className={`text-4xl font-black tracking-wider ${STROOP_ITEMS[stroopPromptIdx].ink}`}>
                      {STROOP_ITEMS[stroopWordIdx].word}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {STROOP_ITEMS.map((item) => (
                      <button
                        key={item.colorName}
                        type="button"
                        onClick={() => handleStroopAnswer(item.colorName)}
                        className="py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm cursor-pointer"
                      >
                        {item.colorName}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 space-y-3">
                  <div className="text-lg font-extrabold">
                    Session Complete: {stroopCorrect} / 8 Correct ({Math.round((stroopCorrect / 8) * 100)}%)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Score saved to your Recovery Scorecard!
                  </p>
                  <button
                    type="button"
                    onClick={resetStroop}
                    className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Play Another Round
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Recent Scorecard History */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <h4 className="font-bold text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Recent Recovery Scores
          </h4>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {[...gameScores].reverse().map((g) => (
              <div
                key={g.id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold">{g.gameName}</div>
                  <div className="text-slate-500">
                    {g.playedAt} • Accuracy {g.accuracyPct}%
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 font-extrabold">
                  +{g.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
