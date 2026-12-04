import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  GAME_A_ITEMS,
  GAME_B_ITEMS,
  GAME_C_ITEMS,
  GAME_E_ITEMS,
  GAME_F_ITEMS,
  GAME_G_ITEMS,
} from '../../data/gamesData';
import { TRANSLATION_ARENA_BANK } from '../../data/translationArenaData';
import {
  GameScoreStat,
  GamesResumeState,
  LanguageDirection,
  MistakeRecord,
} from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';
import {
  build7030Set,
  evaluateTranslationLocal,
  normalizeEnglish,
} from '../../utils/translationEvaluator';
import { getInlineWordMeaning } from '../../utils/wordHelperLookup';
import { TappableSentence } from '../TappableSentence';

type GameId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

interface GamesViewProps {
  savedSession?: GamesResumeState;
  gameHighScores?: Record<string, GameScoreStat>;
  onUpdateResume?: (session: GamesResumeState) => void;
  onRecordGameAttempt?: (params: {
    gameId: string;
    points: number;
    isCorrect: boolean;
    sessionScore: number;
  }) => void;
  onAward: (params: {
    points: number;
    isCorrect: boolean;
    topic: string;
    direction?: LanguageDirection;
  }) => void;
  onRecordMistake: (m: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

const GAME_CARDS: Array<{ id: GameId; title: string; subtitle: string; pointsLabel: string }> = [
  { id: 'A', title: 'Game A · Choose Answer', subtitle: 'Pick the right helping verb, modal, or tense.', pointsLabel: '10 pts' },
  { id: 'B', title: 'Game B · Sentence Builder', subtitle: 'Arrange shuffled word tiles into a clear sentence.', pointsLabel: '20 pts' },
  { id: 'C', title: 'Game C · Find the Mistake', subtitle: 'Spot and fix common English grammar errors.', pointsLabel: '20 pts' },
  { id: 'D', title: 'Game D · Translation Sprint', subtitle: 'Fast 70/30 Sindhi↔English translation round.', pointsLabel: '15–25 pts' },
  { id: 'E', title: 'Game E · Make Your Own Sentence', subtitle: 'Write an original sentence for a given modal or tense.', pointsLabel: '30 pts' },
  { id: 'F', title: 'Game F · Identify the Tense', subtitle: 'Name the exact tense and sentence form.', pointsLabel: '10 pts' },
  { id: 'G', title: 'Game G · Voice & Narration', subtitle: 'Convert Active↔Passive and Direct↔Indirect.', pointsLabel: '20 pts' },
];

export const GamesView: React.FC<GamesViewProps> = ({
  savedSession,
  gameHighScores = {},
  onUpdateResume,
  onRecordGameAttempt,
  onAward,
  onRecordMistake,
  onTapWord,
  activeToken,
}) => {
  const [activeGame, setActiveGame] = useState<GameId>(savedSession?.activeGame ?? 'A');
  const [index, setIndex] = useState<number>(savedSession?.index ?? 0);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    partial?: boolean;
    points: number;
    title: string;
    explanationEn: string;
    explanationSd: string;
    correctAnswer?: string;
  } | null>(null);

  // Game-specific inputs
  const [selectedIdx, setSelectedIdx] = useState<number | null>(savedSession?.selectedIdx ?? null);
  const [builtIndices, setBuiltIndices] = useState<number[]>(savedSession?.builtIndices ?? []);
  const [textInput, setTextInput] = useState<string>(savedSession?.textInput ?? '');
  const [sessionScore, setSessionScore] = useState<number>(savedSession?.sessionScore ?? 0);
  const [sessionCorrect, setSessionCorrect] = useState<number>(savedSession?.sessionCorrect ?? 0);
  const [sessionAttempts, setSessionAttempts] = useState<number>(savedSession?.sessionAttempts ?? 0);
  const [gameDSeed, setGameDSeed] = useState(0);
  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    onUpdateResume?.({
      activeGame,
      index,
      builtIndices,
      textInput,
      selectedIdx,
      sessionScore,
      sessionCorrect,
      sessionAttempts,
    });
  }, [
    activeGame,
    index,
    builtIndices,
    textInput,
    selectedIdx,
    sessionScore,
    sessionCorrect,
    sessionAttempts,
    onUpdateResume,
  ]);

  const awardGameActivity = (params: {
    points: number;
    isCorrect: boolean;
    topic: string;
    direction?: LanguageDirection;
  }) => {
    const nextScore = sessionScore + params.points;
    setSessionScore(nextScore);
    setSessionCorrect((c) => c + (params.isCorrect ? 1 : 0));
    setSessionAttempts((a) => a + 1);
    onRecordGameAttempt?.({
      gameId: activeGame,
      points: params.points,
      isCorrect: params.isCorrect,
      sessionScore: nextScore,
    });
    onAward(params);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const gameDItems = useMemo(() => build7030Set(TRANSLATION_ARENA_BANK, 10).items, [activeGame === 'D', gameDSeed]);

  const resetRoundState = () => {
    setFeedback(null);
    setSelectedIdx(null);
    setBuiltIndices([]);
    setTextInput('');
  };

  const switchGame = (g: GameId) => {
    setActiveGame(g);
    setIndex(0);
    setSessionScore(0);
    setSessionCorrect(0);
    setSessionAttempts(0);
    if (g === 'D') setGameDSeed((s) => s + 1);
    resetRoundState();
  };

  const nextQuestion = (maxLen: number) => {
    setIndex((i) => (i + 1) % maxLen);
    resetRoundState();
  };

  const currentCountMap: Record<GameId, number> = {
    A: GAME_A_ITEMS.length,
    B: GAME_B_ITEMS.length,
    C: GAME_C_ITEMS.length,
    D: gameDItems.length,
    E: GAME_E_ITEMS.length,
    F: GAME_F_ITEMS.length,
    G: GAME_G_ITEMS.length,
  };
  const totalForActive = currentCountMap[activeGame];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
          Grammar Games &amp; Challenges
        </h1>
        <p className="mt-1 text-sm text-[#4E5673]">
          Seven quick-play games designed to test real sentence construction, not guessing. Tap words anywhere for Sindhi help.
        </p>
      </div>

      {/* Game Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {GAME_CARDS.map((g) => {
          const isActive = activeGame === g.id;
          const best = gameHighScores[g.id]?.bestSession || 0;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => switchGame(g.id)}
              className={`min-h-[68px] rounded-xl border p-3 text-left transition cursor-pointer ${
                isActive
                  ? 'bg-[#4338CA] text-white border-[#4338CA]'
                  : 'bg-white text-[#14182B] border-[#DFE4F0] hover:border-[#4338CA]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                <span>Game {g.id}</span>
                <span className={isActive ? 'text-[#F59E0B]' : 'text-[#4E5673]'}>{g.pointsLabel}</span>
              </div>
              <div className="mt-1 text-xs font-bold leading-snug">
                {g.title.replace(`Game ${g.id} · `, '')}
              </div>
              {best > 0 && (
                <div
                  className={`mt-1 text-[10px] font-mono tabular-nums ${
                    isActive ? 'text-white/85' : 'text-[#059669]'
                  }`}
                >
                  Best: {best} pts
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Game Stage */}
      <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-7 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#EEF1F8] pb-3">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-[#4338CA]" />
            <h2 className="font-display text-lg font-bold text-[#14182B]">
              {GAME_CARDS.find((g) => g.id === activeGame)?.title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#4E5673] tabular-nums">
            <span className="inline-flex items-center gap-1 font-bold text-[#059669]">
              <Trophy className="h-3.5 w-3.5 text-[#F59E0B]" />
              Score: {sessionScore} pts ({sessionCorrect}/{sessionAttempts})
            </span>
            <span aria-hidden="true">·</span>
            <span>Best: {gameHighScores[activeGame]?.bestSession || 0} pts</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#4338CA]">
              #{(index % totalForActive) + 1} / {totalForActive}
            </span>
          </div>
        </div>

        {/* GAME A: Choose the Correct Answer (10 pts) */}
        {activeGame === 'A' && (() => {
          const q = GAME_A_ITEMS[index % GAME_A_ITEMS.length];
          const handleCheck = (optIdx: number) => {
            if (feedback) return;
            setSelectedIdx(optIdx);
            const ok = optIdx === q.correctIndex;
            const pts = ok ? 10 : 0;
            awardGameActivity({ points: pts, isCorrect: ok, topic: q.topic });
            if (!ok) {
              onRecordMistake({
                source: 'games',
                topic: q.topic,
                questionPrompt: q.promptEn,
                studentAnswer: q.options[optIdx],
                correctAnswer: q.options[q.correctIndex],
                explanationEn: q.explanationEn,
                explanationSd: q.explanationSd,
                sessionLabel: 'Game A · Choose Answer',
                retryData: { type: 'mcq', options: q.options, correctIndex: q.correctIndex },
              });
            }
            setFeedback({
              isCorrect: ok,
              points: pts,
              title: ok ? 'Correct! (+10 pts)' : 'Not quite — saved to Mistake Notebook',
              explanationEn: q.explanationEn,
              explanationSd: q.explanationSd,
              correctAnswer: q.options[q.correctIndex],
            });
          };

          return (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-2">
                <TappableSentence text={q.promptEn} lang="en" onTapWord={onTapWord} activeToken={activeToken} className="text-lg font-semibold" />
                <div dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">{q.promptSd}</div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleCheck(idx)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                      feedback
                        ? idx === q.correctIndex
                          ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                          : selectedIdx === idx
                          ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]'
                          : 'border-[#DFE4F0] bg-white text-[#4E5673]'
                        : 'border-[#DFE4F0] bg-white hover:border-[#4338CA]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(GAME_A_ITEMS.length)} />}
            </div>
          );
        })()}

        {/* GAME B: Sentence Builder (20 pts) */}
        {activeGame === 'B' && (() => {
          const q = GAME_B_ITEMS[index % GAME_B_ITEMS.length];
          const assembled = builtIndices.map((i) => q.shuffledTokens[i]).join(' ');

          const handleCheck = () => {
            if (feedback || builtIndices.length === 0) return;
            const normBuilt = normalizeEnglish(assembled);
            const normTarget = normalizeEnglish(q.targetSentence);
            const ok = normBuilt === normTarget;
            const pts = ok ? 20 : 0;
            awardGameActivity({ points: pts, isCorrect: ok, topic: q.topic });
            if (!ok) {
              onRecordMistake({
                source: 'games',
                topic: q.topic,
                questionPrompt: `Build sentence: ${q.meaningSd}`,
                studentAnswer: assembled,
                correctAnswer: q.targetSentence,
                explanationEn: q.explanationEn,
                explanationSd: q.explanationSd,
                sessionLabel: 'Game B · Sentence Builder',
              });
            }
            setFeedback({
              isCorrect: ok,
              points: pts,
              title: ok ? 'Perfect Sentence! (+20 pts)' : 'Word order needs adjustment',
              explanationEn: q.explanationEn,
              explanationSd: q.explanationSd,
              correctAnswer: q.targetSentence,
            });
          };

          return (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
                <div className="text-xs font-semibold text-[#4338CA]">Arrange the tiles to match this Sindhi sentence:</div>
                <p dir="rtl" lang="sd" className="mt-1 font-sindhi text-xl font-semibold text-[#14182B] text-right">
                  {q.meaningSd}
                </p>
              </div>

              {/* Assembly Tray */}
              <div className="min-h-[64px] rounded-xl border-2 border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-3 flex flex-wrap gap-2 items-center">
                {builtIndices.length === 0 ? (
                  <span className="text-sm text-[#4E5673]">Tap word tiles below in order...</span>
                ) : (
                  builtIndices.map((tokIdx, pos) => (
                    <button
                      key={`${tokIdx}-${pos}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setBuiltIndices((prev) => prev.filter((_, p) => p !== pos))}
                      className="min-h-[40px] rounded-xl bg-[#4338CA] px-3.5 py-2 text-sm font-semibold text-white cursor-pointer"
                    >
                      {q.shuffledTokens[tokIdx]}
                    </button>
                  ))
                )}
              </div>

              {/* Available Tiles with Sindhi meanings underneath */}
              <div className="flex flex-wrap gap-2">
                {q.shuffledTokens.map((tok, i) => {
                  const used = builtIndices.includes(i);
                  const tileGloss = getInlineWordMeaning(tok, 'en');
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={used || Boolean(feedback)}
                      onClick={() => setBuiltIndices((prev) => [...prev, i])}
                      className={`min-h-[52px] rounded-xl border px-3.5 py-2 flex flex-col items-center justify-center transition ${
                        used
                          ? 'bg-[#EEF1F8] text-[#4E5673]/40 border-[#DFE4F0] cursor-not-allowed'
                          : 'bg-white text-[#14182B] border-[#DFE4F0] hover:border-[#4338CA] cursor-pointer'
                      }`}
                    >
                      <span className="text-sm font-semibold">{tok}</span>
                      {tileGloss && (
                        <span
                          dir="rtl"
                          lang="sd"
                          className={`font-sindhi text-[11px] font-medium ${
                            used ? 'text-[#4E5673]/40' : 'text-[#4338CA]'
                          }`}
                        >
                          {tileGloss}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {!feedback && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setBuiltIndices([])}
                    className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-4 py-2 text-xs font-semibold text-[#4E5673] hover:bg-[#EEF1F8] cursor-pointer"
                  >
                    Clear Tiles
                  </button>
                  <button
                    type="button"
                    disabled={builtIndices.length === 0}
                    onClick={handleCheck}
                    className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2 text-sm font-semibold text-white disabled:opacity-45 cursor-pointer"
                  >
                    Check Sentence
                  </button>
                </div>
              )}

              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(GAME_B_ITEMS.length)} />}
            </div>
          );
        })()}

        {/* GAME C: Find the Mistake (20 pts) */}
        {activeGame === 'C' && (() => {
          const q = GAME_C_ITEMS[index % GAME_C_ITEMS.length];
          const handlePick = (optIdx: number) => {
            if (feedback) return;
            setSelectedIdx(optIdx);
            const ok = optIdx === q.correctOptionIndex;
            const pts = ok ? 20 : 0;
            awardGameActivity({ points: pts, isCorrect: ok, topic: q.topic });
            if (!ok) {
              onRecordMistake({
                source: 'games',
                topic: q.topic,
                questionPrompt: `Fix: ${q.sentenceWithMistake}`,
                studentAnswer: q.options[optIdx],
                correctAnswer: q.correctedSentence,
                explanationEn: q.explanationEn,
                explanationSd: q.explanationSd,
                sessionLabel: 'Game C · Find Mistake',
              });
            }
            setFeedback({
              isCorrect: ok,
              points: pts,
              title: ok ? 'Error Fixed! (+20 pts)' : 'Look closely at the corrected version',
              explanationEn: q.explanationEn,
              explanationSd: q.explanationSd,
              correctAnswer: q.correctedSentence,
            });
          };

          return (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 space-y-1.5">
                <div className="text-xs font-semibold text-[#9F1239]">Find and fix the grammar mistake in this sentence:</div>
                <TappableSentence text={q.sentenceWithMistake} lang="en" onTapWord={onTapWord} activeToken={activeToken} className="text-lg font-semibold text-[#14182B]" />
                <div dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">{q.meaningSd}</div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePick(idx)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                      feedback
                        ? idx === q.correctOptionIndex
                          ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                          : selectedIdx === idx
                          ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]'
                          : 'border-[#DFE4F0] bg-white'
                        : 'border-[#DFE4F0] bg-white hover:border-[#4338CA]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(GAME_C_ITEMS.length)} />}
            </div>
          );
        })()}

        {/* GAME D: Translation Challenge (15-25 pts) */}
        {activeGame === 'D' && (() => {
          const q = gameDItems[index % gameDItems.length];
          const handleCheck = (e: React.FormEvent) => {
            e.preventDefault();
            if (feedback) return;
            const evalRes = evaluateTranslationLocal(q, textInput);
            const ok = evalRes.status === 'correct' || evalRes.status === 'review';
            awardGameActivity({ points: evalRes.pointsEarned, isCorrect: ok, topic: q.topic, direction: q.direction });
            if (evalRes.status === 'incorrect' || evalRes.status === 'partial') {
              onRecordMistake({
                source: 'games',
                topic: q.topic,
                questionPrompt: q.prompt,
                studentAnswer: textInput || '(blank)',
                correctAnswer: evalRes.correctedAnswer,
                explanationEn: evalRes.explanationEn,
                explanationSd: evalRes.explanationSd,
                sessionLabel: 'Game D · Translation Challenge',
              });
            }
            setFeedback({
              isCorrect: ok,
              partial: evalRes.status === 'partial',
              points: evalRes.pointsEarned,
              title: `${evalRes.feedbackEn} (+${evalRes.pointsEarned} pts)`,
              explanationEn: evalRes.explanationEn,
              explanationSd: evalRes.explanationSd,
              correctAnswer: evalRes.correctedAnswer,
            });
          };

          return (
            <form onSubmit={handleCheck} className="space-y-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-1.5">
                <div className="text-xs font-semibold text-[#4338CA]">
                  {q.direction === 'sd-to-en' ? 'Translate Sindhi → English' : 'Translate English → Sindhi'} · {q.points} pts
                </div>
                <TappableSentence
                  text={q.prompt}
                  lang={q.direction === 'sd-to-en' ? 'sd' : 'en'}
                  onTapWord={onTapWord}
                  activeToken={activeToken}
                  className="text-xl font-semibold text-[#14182B]"
                />
              </div>
              <input
                type="text"
                dir={q.direction === 'sd-to-en' ? 'ltr' : 'rtl'}
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={q.direction === 'sd-to-en' ? 'Type English translation...' : 'سنڌي ترجمو لکو...'}
                className="w-full min-h-[48px] rounded-xl border border-[#DFE4F0] px-4 py-2.5 text-base focus:outline-none focus:border-[#4338CA]"
              />
              {!feedback && (
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Check Translation
                </button>
              )}
              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(gameDItems.length)} />}
            </form>
          );
        })()}

        {/* GAME E: Make Your Own Sentence (30 pts) */}
        {activeGame === 'E' && (() => {
          const q = GAME_E_ITEMS[index % GAME_E_ITEMS.length];
          const handleCheck = (e: React.FormEvent) => {
            e.preventDefault();
            if (feedback) return;
            const trimmed = textInput.trim();
            const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

            let ok = false;
            let reasonEn = '';
            let reasonSd = '';

            if (wordCount < 3) {
              reasonEn = 'Please write a complete sentence with at least 3 words.';
              reasonSd = 'مهرباني ڪري گهٽ ۾ گهٽ ٽن لفظن جو مڪمل جملو لکو.';
            } else if (q.antiPatternRegex && q.antiPatternRegex.test(trimmed)) {
              reasonEn = q.antiPatternReasonEn || 'Check the verb form after the modal.';
              reasonSd = q.antiPatternReasonSd || 'موڊل فعل کان پوءِ فعل جي صورت چيڪ ڪريو.';
            } else if (q.requiredRegex.test(trimmed)) {
              ok = true;
              reasonEn = `Great original sentence using ${q.targetVerbOrModal}!`;
              reasonSd = `تمام سٺو! توهان "${q.targetVerbOrModal}" جو صحيح استعمال ڪيو.`;
            } else {
              reasonEn = `Make sure your sentence uses the required pattern: ${q.targetVerbOrModal}.`;
              reasonSd = `پڪ ڪريو ته جملي ۾ گهربل ڍانچو (${q.targetVerbOrModal}) شامل آهي.`;
            }

            const pts = ok ? 30 : 0;
            awardGameActivity({ points: pts, isCorrect: ok, topic: q.topic });
            if (!ok) {
              onRecordMistake({
                source: 'games',
                topic: q.topic,
                questionPrompt: q.promptEn,
                studentAnswer: trimmed || '(blank)',
                correctAnswer: q.sampleAnswers[0],
                explanationEn: reasonEn,
                explanationSd: reasonSd,
                sessionLabel: 'Game E · Make Your Own Sentence',
              });
            }
            setFeedback({
              isCorrect: ok,
              points: pts,
              title: ok ? 'Original Sentence Accepted! (+30 pts)' : 'Adjust your sentence pattern',
              explanationEn: reasonEn,
              explanationSd: reasonSd,
              correctAnswer: `Sample: ${q.sampleAnswers.join(' / ')}`,
            });
          };

          return (
            <form onSubmit={handleCheck} className="space-y-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-1.5">
                <div className="text-xs font-semibold text-[#F59E0B]">Target Structure: {q.targetVerbOrModal} · 30 pts</div>
                <p className="text-base font-semibold text-[#14182B]">{q.promptEn}</p>
                <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">{q.promptSd}</p>
                <p className="text-xs text-[#4E5673] pt-1">Hint: {q.hintEn}</p>
              </div>
              <input
                type="text"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Write your original English sentence here..."
                className="w-full min-h-[48px] rounded-xl border border-[#DFE4F0] px-4 py-2.5 text-base focus:outline-none focus:border-[#4338CA]"
              />
              {!feedback && (
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Check My Sentence
                </button>
              )}
              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(GAME_E_ITEMS.length)} />}
            </form>
          );
        })()}

        {/* GAME F: Identify the Tense (10 pts) */}
        {activeGame === 'F' && (() => {
          const q = GAME_F_ITEMS[index % GAME_F_ITEMS.length];
          const handlePick = (optIdx: number) => {
            if (feedback) return;
            setSelectedIdx(optIdx);
            const ok = optIdx === q.correctIndex;
            const pts = ok ? 10 : 0;
            awardGameActivity({ points: pts, isCorrect: ok, topic: 'Identify the Tense' });
            if (!ok) {
              onRecordMistake({
                source: 'games',
                topic: 'Identify the Tense',
                questionPrompt: q.sentenceEn,
                studentAnswer: q.options[optIdx],
                correctAnswer: q.options[q.correctIndex],
                explanationEn: q.explanationEn,
                explanationSd: q.explanationSd,
                sessionLabel: 'Game F · Identify Tense',
              });
            }
            setFeedback({
              isCorrect: ok,
              points: pts,
              title: ok ? 'Tense Identified! (+10 pts)' : 'Review this tense clue',
              explanationEn: q.explanationEn,
              explanationSd: q.explanationSd,
              correctAnswer: q.options[q.correctIndex],
            });
          };

          return (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4338CA]">Identify the tense &amp; sentence form:</span>
                  {speechAvailable && (
                    <button
                      type="button"
                      onClick={() => speakWordOffline(q.sentenceEn, 0.85)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Listen</span>
                    </button>
                  )}
                </div>
                <TappableSentence text={q.sentenceEn} lang="en" onTapWord={onTapWord} activeToken={activeToken} className="text-xl font-semibold text-[#14182B]" />
                <div className="pt-1.5 border-t border-[#DFE4F0]">
                  <TappableSentence text={q.sentenceSd} lang="sd" onTapWord={onTapWord} activeToken={activeToken} className="text-base text-[#4E5673]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePick(idx)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${
                      feedback
                        ? idx === q.correctIndex
                          ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                          : selectedIdx === idx
                          ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]'
                          : 'border-[#DFE4F0] bg-white'
                        : 'border-[#DFE4F0] bg-white hover:border-[#4338CA]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(GAME_F_ITEMS.length)} />}
            </div>
          );
        })()}

        {/* GAME G: Voice & Narration Challenge (20 pts) */}
        {activeGame === 'G' && (() => {
          const q = GAME_G_ITEMS[index % GAME_G_ITEMS.length];
          const handleCheck = (e: React.FormEvent) => {
            e.preventDefault();
            if (feedback) return;
            const normStudent = normalizeEnglish(textInput);
            const ok = q.acceptedAnswers.some((ans) => normalizeEnglish(ans) === normStudent);
            const pts = ok ? 20 : 0;
            awardGameActivity({
              points: pts,
              isCorrect: ok,
              topic: q.mode === 'voice' ? 'Active & Passive Voice' : 'Direct & Indirect Speech',
            });
            if (!ok) {
              onRecordMistake({
                source: 'games',
                topic: q.directionLabel,
                questionPrompt: q.promptEn,
                studentAnswer: textInput || '(blank)',
                correctAnswer: q.acceptedAnswers[0],
                explanationEn: q.explanationEn,
                explanationSd: q.explanationSd,
                sessionLabel: 'Game G · Voice & Narration',
              });
            }
            setFeedback({
              isCorrect: ok,
              points: pts,
              title: ok ? 'Transformation Mastered! (+20 pts)' : 'Compare with the model transformation',
              explanationEn: q.explanationEn,
              explanationSd: q.explanationSd,
              correctAnswer: q.acceptedAnswers[0],
            });
          };

          return (
            <form onSubmit={handleCheck} className="space-y-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-1.5">
                <div className="text-xs font-semibold text-[#F43F5E]">{q.directionLabel} · 20 pts</div>
                <TappableSentence text={q.promptEn} lang="en" onTapWord={onTapWord} activeToken={activeToken} className="text-xl font-semibold text-[#14182B]" />
                <div dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">{q.promptSd}</div>
                <p className="text-xs text-[#4E5673]">Hint: {q.hintEn}</p>
              </div>
              <input
                type="text"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type the converted sentence here..."
                className="w-full min-h-[48px] rounded-xl border border-[#DFE4F0] px-4 py-2.5 text-base focus:outline-none focus:border-[#4338CA]"
              />
              {!feedback && (
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Check Conversion
                </button>
              )}
              {feedback && <GameFeedbackBox feedback={feedback} onNext={() => nextQuestion(GAME_G_ITEMS.length)} />}
            </form>
          );
        })()}
      </div>
    </div>
  );
};

const GameFeedbackBox: React.FC<{
  feedback: {
    isCorrect: boolean;
    partial?: boolean;
    points: number;
    title: string;
    explanationEn: string;
    explanationSd: string;
    correctAnswer?: string;
  };
  onNext: () => void;
}> = ({ feedback, onNext }) => (
  <div
    className={`rounded-xl border p-4 space-y-2 ${
      feedback.isCorrect
        ? 'border-[#A7F3D0] bg-[#ECFDF5]'
        : feedback.partial
        ? 'border-[#FDE68A] bg-[#FFFBEB]'
        : 'border-[#FECDD3] bg-[#FFF1F2]'
    }`}
  >
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-2 font-bold text-sm">
        {feedback.isCorrect ? (
          <CheckCircle2 className="h-5 w-5 text-[#059669]" />
        ) : feedback.partial ? (
          <Sparkles className="h-5 w-5 text-[#D97706]" />
        ) : (
          <XCircle className="h-5 w-5 text-[#F43F5E]" />
        )}
        <span className="text-[#14182B]">{feedback.title}</span>
      </div>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#14182B] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Next Question</span>
      </button>
    </div>
    {feedback.correctAnswer && (
      <p className="text-xs font-semibold text-[#14182B]">
        Model answer: <span className="text-[#059669]">{feedback.correctAnswer}</span>
      </p>
    )}
    <p className="text-xs text-[#14182B]">{feedback.explanationEn}</p>
    <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
      {feedback.explanationSd}
    </p>
  </div>
);
