import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  RotateCcw,
  Send,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { TRANSLATION_ARENA_BANK } from '../../data/translationArenaData';
import {
  ArenaResumeState,
  EvaluationResult,
  LanguageDirection,
  MistakeRecord,
  ScoredSessionEntry,
  StudentState,
  TranslationQuestion,
} from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';
import { learnedSentenceToTranslationQuestion } from '../../utils/tutorApi';
import { build7030Set, evaluateTranslationLocal } from '../../utils/translationEvaluator';
import { TappableSentence } from '../TappableSentence';

interface TranslationArenaViewProps {
  student: StudentState;
  onAward: (params: {
    points: number;
    isCorrect: boolean;
    topic: string;
    direction?: LanguageDirection;
    arenaLevel?: number;
  }) => void;
  onRecordMistake: (m: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => void;
  onUpdateResume?: (arenaSession: ArenaResumeState | undefined) => void;
  onRecordSessionScore?: (entry: Omit<ScoredSessionEntry, 'id' | 'dateISO'>) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
  initialMixedMode?: boolean;
}

const LEVEL_TITLES: Record<number, string> = {
  1: 'Level 1 · Basic Words & Short Sentences',
  2: 'Level 2 · Simple Present & Past',
  3: 'Level 3 · Continuous & Perfect Tenses',
  4: 'Level 4 · All 12 Tenses & Modal Verbs',
  5: 'Level 5 · Questions, Negatives & Conditionals',
  6: 'Level 6 · Voice, Narration & Longer Sentences',
  7: 'Level 7 · Advanced Mixed Grammar',
};

export const TranslationArenaView: React.FC<TranslationArenaViewProps> = ({
  student,
  onAward,
  onRecordMistake,
  onUpdateResume,
  onRecordSessionScore,
  onTapWord,
  activeToken,
  initialMixedMode = false,
}) => {
  const savedArena = student.resumeState?.arenaSession;
  const hasSavedArena =
    !initialMixedMode &&
    Boolean(savedArena && savedArena.questionIds.length > 0 && savedArena.currentIndex < savedArena.questionIds.length);

  const [selectedLevel, setSelectedLevel] = useState<number>(
    hasSavedArena ? savedArena!.selectedLevel : student.unlockedArenaLevel
  );
  const [mixedChallengeMode, setMixedChallengeMode] = useState<boolean>(
    initialMixedMode ? true : hasSavedArena ? savedArena!.mixedChallengeMode : false
  );
  const [roundSize, setRoundSize] = useState<5 | 10>(
    hasSavedArena ? savedArena!.roundSize : 5
  );
  const [restoredQuestionIds, setRestoredQuestionIds] = useState<string[] | null>(
    hasSavedArena ? savedArena!.questionIds : null
  );
  const [roundKey, setRoundKey] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(
    hasSavedArena ? savedArena!.currentIndex : 0
  );
  const [answerText, setAnswerText] = useState(
    hasSavedArena ? savedArena!.answerText : ''
  );
  const [showHint, setShowHint] = useState(false);
  const [showPromptMeanings, setShowPromptMeanings] = useState<boolean>(student.showInlineMeanings);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [bannerError, setBannerError] = useState(false);
  const speechAvailable = isSpeechSupported();

  const learnedQuestions = useMemo(
    () =>
      (student.learnedSentences || []).map((s, idx) =>
        learnedSentenceToTranslationQuestion(s, idx)
      ),
    [student.learnedSentences]
  );

  const [roundResults, setRoundResults] = useState<
    Array<{ q: TranslationQuestion; res: EvaluationResult }>
  >(() => {
    if (!hasSavedArena || !savedArena) return [];
    const lookupPool = [...learnedQuestions, ...TRANSLATION_ARENA_BANK];
    return savedArena.roundResults
      .map((rr) => {
        const q = lookupPool.find((item) => item.id === rr.questionId);
        return q ? { q, res: rr.res } : null;
      })
      .filter((x): x is { q: TranslationQuestion; res: EvaluationResult } => x !== null);
  });

  const roundData = useMemo(() => {
    const mergedBank = [...learnedQuestions, ...TRANSLATION_ARENA_BANK];
    if (restoredQuestionIds && restoredQuestionIds.length > 0) {
      const restoredItems = restoredQuestionIds
        .map((id) => mergedBank.find((q) => q.id === id))
        .filter((q): q is TranslationQuestion => Boolean(q));
      if (restoredItems.length > 0) {
        const sdCount = restoredItems.filter((i) => i.direction === 'sd-to-en').length;
        return {
          items: restoredItems,
          sdToEnCount: sdCount,
          enToSdCount: restoredItems.length - sdCount,
          roundingNote: `Resumed round (${sdCount} SD→EN / ${restoredItems.length - sdCount} EN→SD)`,
        };
      }
    }

    if (mixedChallengeMode) {
      const shuffledAll = [...mergedBank].sort(() => Math.random() - 0.5);
      return build7030Set(shuffledAll, roundSize);
    }
    const levelPool = mergedBank.filter((q) => q.level <= selectedLevel);
    const prioritized = [
      ...learnedQuestions.filter((q) => q.level <= selectedLevel),
      ...TRANSLATION_ARENA_BANK.filter((q) => q.level === selectedLevel),
      ...levelPool.filter((q) => q.level < selectedLevel),
    ];
    return build7030Set(prioritized, roundSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLevel, mixedChallengeMode, roundSize, roundKey, restoredQuestionIds]);

  const currentQuestion = roundData.items[currentIndex];
  const isFinished = currentIndex >= roundData.items.length;

  useEffect(() => {
    if (roundData.items.length === 0) return;
    onUpdateResume?.({
      selectedLevel,
      mixedChallengeMode,
      roundSize,
      currentIndex,
      answerText,
      questionIds: roundData.items.map((q) => q.id),
      roundResults: roundResults.map((r) => ({ questionId: r.q.id, res: r.res })),
    });
  }, [
    selectedLevel,
    mixedChallengeMode,
    roundSize,
    currentIndex,
    answerText,
    roundData.items,
    roundResults,
    onUpdateResume,
  ]);

  const startNewRound = (level = selectedLevel, size = roundSize, mixed = mixedChallengeMode) => {
    setRestoredQuestionIds(null);
    setSelectedLevel(level);
    setMixedChallengeMode(mixed);
    setRoundSize(size);
    setCurrentIndex(0);
    setAnswerText('');
    setShowHint(false);
    setEvaluation(null);
    setRoundResults([]);
    setRoundKey((k) => k + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || evaluation) return;

    const result = evaluateTranslationLocal(currentQuestion, answerText);
    setEvaluation(result);
    const nextResults = [...roundResults, { q: currentQuestion, res: result }];
    setRoundResults(nextResults);

    const countsAsPass = result.status === 'correct' || result.status === 'review';
    onAward({
      points: result.pointsEarned,
      isCorrect: countsAsPass,
      topic: currentQuestion.topic,
      direction: currentQuestion.direction,
      arenaLevel: selectedLevel,
    });

    if (nextResults.length >= roundData.items.length) {
      const roundScore = nextResults.reduce((s, r) => s + r.res.pointsEarned, 0);
      const roundCorrect = nextResults.filter(
        (r) => r.res.status === 'correct' || r.res.status === 'review'
      ).length;
      onRecordSessionScore?.({
        mode: 'arena',
        label: mixedChallengeMode ? 'Different Translations Mix' : `Arena Level ${selectedLevel}`,
        score: roundScore,
        correct: roundCorrect,
        total: roundData.items.length,
      });
    }

    if (result.status === 'incorrect' || result.status === 'partial') {
      onRecordMistake({
        source: 'arena',
        topic: currentQuestion.topic,
        questionPrompt: currentQuestion.prompt,
        studentAnswer: result.studentAnswer || '(blank)',
        correctAnswer: result.correctedAnswer,
        explanationEn: result.explanationEn,
        explanationSd: result.explanationSd,
        sessionLabel: mixedChallengeMode
          ? 'Different Translations Mix'
          : `Arena Level ${selectedLevel}`,
        retryData: {
          type: 'translation',
          direction: currentQuestion.direction,
          acceptedAnswers: currentQuestion.acceptedAnswers,
        },
      });
    }
  };

  const handleNext = () => {
    setCurrentIndex((i) => i + 1);
    setAnswerText('');
    setShowHint(false);
    setEvaluation(null);
  };

  return (
    <div className="space-y-6">
      {/* Arena Header Banner */}
      <div className="rounded-2xl border border-[#DFE4F0] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#4E5673]">
              <span className="font-semibold text-[#4338CA]">English Translation Arena</span>
              <span aria-hidden="true">·</span>
              <span>70% Sindhi→English · 30% English→Sindhi</span>
            </div>
            <h1 className="mt-2 font-display text-2xl md:text-3xl font-bold text-[#14182B]">
              Two-Way Translation Mastery
            </h1>
            <p className="mt-1.5 text-sm text-[#4E5673]">
              {roundData.roundingNote} Tap any word in the prompt sentence to check its meaning without losing your typed answer.
            </p>
          </div>

          {/* Round size toggle */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-[#4E5673]">Questions per round:</span>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8]">
              {([5, 10] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => startNewRound(selectedLevel, sz, mixedChallengeMode)}
                  className={`min-h-[40px] px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    roundSize === sz ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
                  }`}
                >
                  {sz} ({Math.round(sz * 0.7)} SD→EN / {sz - Math.round(sz * 0.7)} EN→SD)
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#EEF1F8] min-h-[160px] flex items-center justify-center">
          {!bannerError ? (
            <img
              src="/src/assets/images/arena_banner_1796172370965.jpg"
              alt="Bilingual Translation Arena bridge illustration"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="p-6 text-center text-sm font-semibold text-[#4338CA]">
              70% Sindhi→English · 30% English→Sindhi
            </div>
          )}
        </div>
      </div>

      {/* Level Selector (1-7) + Different Translations Test (Mixed) */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => startNewRound(selectedLevel, roundSize, true)}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition cursor-pointer ${
            mixedChallengeMode
              ? 'bg-[#F43F5E] text-white border-[#F43F5E] shadow-xs'
              : 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3] hover:border-[#F43F5E]'
          }`}
          title="Practice a randomized 70/30 mix of varied translations across all topics"
        >
          <Shuffle className="h-4 w-4" />
          <span>Different Translations Test (Mixed)</span>
        </button>

        {[1, 2, 3, 4, 5, 6, 7].map((lvl) => {
          const unlocked = lvl <= student.unlockedArenaLevel;
          const active = !mixedChallengeMode && lvl === selectedLevel;
          return (
            <button
              key={lvl}
              type="button"
              disabled={!unlocked}
              onClick={() => startNewRound(lvl, roundSize, false)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
                active
                  ? 'bg-[#4338CA] text-white border-[#4338CA]'
                  : unlocked
                  ? 'bg-white text-[#14182B] border-[#DFE4F0] hover:border-[#4338CA] cursor-pointer'
                  : 'bg-[#EEF1F8] text-[#4E5673]/60 border-[#DFE4F0] cursor-not-allowed'
              }`}
              title={unlocked ? LEVEL_TITLES[lvl] : 'Reach >=65% accuracy on current level to unlock'}
            >
              {!unlocked && <Lock className="h-3.5 w-3.5" />}
              <span>Level {lvl}</span>
            </button>
          );
        })}
      </div>

      {/* Active Arena Card or Summary */}
      {isFinished ? (
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#14182B]">
                {mixedChallengeMode ? 'Different Translations Round Complete!' : 'Arena Round Complete!'}
              </h2>
              <p className="text-sm text-[#4E5673]">
                {mixedChallengeMode
                  ? 'Mixed Topics (70% Sindhi→English · 30% English→Sindhi) · Play again for a fresh set!'
                  : `${LEVEL_TITLES[selectedLevel]} · Keep accuracy at 65%+ to unlock higher levels.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => startNewRound(selectedLevel, roundSize, mixedChallengeMode)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Another Round</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5">
              <div className="text-xs text-[#4E5673]">Points Earned</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#4338CA] tabular-nums">
                {roundResults.reduce((s, r) => s + r.res.pointsEarned, 0)}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5">
              <div className="text-xs text-[#4E5673]">Full Correct</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#059669] tabular-nums">
                {roundResults.filter((r) => r.res.status === 'correct').length}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5">
              <div className="text-xs text-[#4E5673]">Partial / Review</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#F59E0B] tabular-nums">
                {roundResults.filter((r) => r.res.status === 'partial' || r.res.status === 'review').length}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5">
              <div className="text-xs text-[#4E5673]">Needs Revision</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#F43F5E] tabular-nums">
                {roundResults.filter((r) => r.res.status === 'incorrect').length}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-7 space-y-5">
          {/* Progress header */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="text-xs font-medium text-[#4E5673]">
              <span className="font-semibold text-[#4338CA]">
                {currentQuestion.direction === 'sd-to-en'
                  ? 'Sindhi → English (70% track)'
                  : 'English → Sindhi (30% track)'}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{currentQuestion.topic}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">{currentQuestion.points} pts</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono font-semibold text-[#14182B] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#059669]">
                <Trophy className="h-3.5 w-3.5 text-[#F59E0B]" />
                {roundResults.reduce((s, r) => s + r.res.pointsEarned, 0)} pts
                {student.scoreBoard?.bestArenaScore > 0
                  ? ` (Best ${student.scoreBoard.bestArenaScore})`
                  : ''}
              </span>
              <span>
                Question {currentIndex + 1} / {roundData.items.length}
              </span>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-[#EEF1F8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4338CA] transition-all"
              style={{
                width: `${((currentIndex + (evaluation ? 1 : 0)) / roundData.items.length) * 100}%`,
              }}
            />
          </div>

          {/* Prompt Sentence (Tappable without clearing input!) */}
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs text-[#4E5673]">
                {currentQuestion.direction === 'sd-to-en'
                  ? 'Translate this Sindhi sentence into natural English:'
                  : 'Translate this English sentence into natural Sindhi:'}
              </div>
              <div className="flex items-center gap-2">
                {currentQuestion.direction === 'en-to-sd' && speechAvailable && (
                  <button
                    type="button"
                    onClick={() => speakWordOffline(currentQuestion.prompt, 0.85)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPromptMeanings((v) => !v)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                >
                  {showPromptMeanings ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showPromptMeanings ? 'Hide Word Meanings' : 'Show Word Meanings'}</span>
                </button>
              </div>
            </div>
            <div className={currentQuestion.direction === 'sd-to-en' ? 'text-right' : 'text-left'}>
              <TappableSentence
                text={currentQuestion.prompt}
                lang={currentQuestion.direction === 'sd-to-en' ? 'sd' : 'en'}
                onTapWord={onTapWord}
                activeToken={activeToken}
                showMeanings={showPromptMeanings}
                className="text-xl md:text-2xl font-semibold text-[#14182B]"
              />
            </div>
          </div>

          {/* Optional Hint */}
          <div>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              <span>{showHint ? 'Hide Grammar Hint' : 'Show Grammar Hint'}</span>
            </button>
            {showHint && (
              <div className="mt-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-sm space-y-1">
                <p className="text-[#14182B]">{currentQuestion.hintEn}</p>
                <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">
                  {currentQuestion.hintSd}
                </p>
              </div>
            )}
          </div>

          {/* Student Answer Input */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <label htmlFor="arena-answer" className="block text-xs font-semibold text-[#4E5673]">
              {currentQuestion.direction === 'sd-to-en'
                ? 'Your English Translation (LTR):'
                : 'توهان جو سنڌي ترجمو (RTL):'}
            </label>
            <textarea
              id="arena-answer"
              rows={2}
              dir={currentQuestion.direction === 'sd-to-en' ? 'ltr' : 'rtl'}
              lang={currentQuestion.direction === 'sd-to-en' ? 'en' : 'sd'}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              disabled={Boolean(evaluation)}
              placeholder={
                currentQuestion.direction === 'sd-to-en'
                  ? 'Write your English sentence here...'
                  : 'هتي پنهنجو سنڌي جملو لکو...'
              }
              className={`w-full rounded-xl border border-[#DFE4F0] bg-white p-3.5 text-base text-[#14182B] focus:outline-none focus:border-[#4338CA] ${
                currentQuestion.direction === 'en-to-sd' ? 'font-sindhi text-right text-lg' : ''
              }`}
            />

            {!evaluation && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#4E5673]">
                  Valid alternatives &amp; minor punctuation differences are accepted.
                </span>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] active:scale-[0.98] transition cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Check Translation</span>
                </button>
              </div>
            )}
          </form>

          {/* Local Evaluation Result */}
          {evaluation && (
            <div
              className={`rounded-2xl border p-5 space-y-3 ${
                evaluation.status === 'correct'
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                  : evaluation.status === 'partial' || evaluation.status === 'review'
                  ? 'border-[#FDE68A] bg-[#FFFBEB]'
                  : 'border-[#FECDD3] bg-[#FFF1F2]'
              }`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 font-display text-base font-bold">
                  {evaluation.status === 'correct' && (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                      <span className="text-[#065F46]">
                        Correct! (+{evaluation.pointsEarned} pts)
                      </span>
                    </>
                  )}
                  {evaluation.status === 'partial' && (
                    <>
                      <Sparkles className="h-5 w-5 text-[#D97706]" />
                      <span className="text-[#92400E]">
                        Partial Credit (+{evaluation.pointsEarned} pts)
                      </span>
                    </>
                  )}
                  {evaluation.status === 'review' && (
                    <>
                      <AlertCircle className="h-5 w-5 text-[#D97706]" />
                      <span className="text-[#92400E]">
                        Marked for Review (+{evaluation.pointsEarned} pts)
                      </span>
                    </>
                  )}
                  {evaluation.status === 'incorrect' && (
                    <>
                      <AlertCircle className="h-5 w-5 text-[#F43F5E]" />
                      <span className="text-[#9F1239]">Needs Correction (0 pts)</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[44px] rounded-xl bg-[#14182B] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                >
                  {currentIndex + 1 < roundData.items.length ? 'Next Question' : 'View Round Summary'}
                </button>
              </div>

              <p className="text-sm text-[#14182B]">{evaluation.feedbackEn}</p>
              <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#14182B] text-right">
                {evaluation.feedbackSd}
              </p>

              {/* Show Student Answer and Suggested Correction Separately */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl bg-white/85 border border-[#DFE4F0] p-3">
                  <div className="text-xs font-semibold text-[#4E5673]">Your Answer</div>
                  <p
                    dir={currentQuestion.direction === 'en-to-sd' ? 'rtl' : 'ltr'}
                    className={`mt-1 text-sm font-medium text-[#14182B] ${
                      currentQuestion.direction === 'en-to-sd' ? 'font-sindhi text-right text-base' : ''
                    }`}
                  >
                    {evaluation.studentAnswer || '(empty)'}
                  </p>
                </div>

                <div className="rounded-xl bg-white/85 border border-[#DFE4F0] p-3">
                  <div className="text-xs font-semibold text-[#059669]">
                    {currentQuestion.suggestedTranslationNote ? 'Suggested Translation' : 'Model / Suggested Answer'}
                  </div>
                  <p
                    dir={currentQuestion.direction === 'en-to-sd' ? 'rtl' : 'ltr'}
                    className={`mt-1 text-sm font-semibold text-[#14182B] ${
                      currentQuestion.direction === 'en-to-sd' ? 'font-sindhi text-right text-base' : ''
                    }`}
                  >
                    {evaluation.correctedAnswer}
                  </p>
                  {evaluation.suggestedAlternatives.length > 0 && (
                    <p className="mt-1 text-xs text-[#4E5673]">
                      Also accepted: {evaluation.suggestedAlternatives.slice(0, 2).join(' · ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white/85 border border-[#DFE4F0] p-3 text-xs space-y-1">
                <p className="text-[#14182B]">
                  <strong>Grammar Note:</strong> {evaluation.explanationEn}
                </p>
                <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
                  {evaluation.explanationSd}
                </p>
                {currentQuestion.suggestedTranslationNote && (
                  <p className="text-[#B45309] pt-1">{currentQuestion.suggestedTranslationNote}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
