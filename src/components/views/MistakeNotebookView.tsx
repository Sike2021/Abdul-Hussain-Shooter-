import React, { useState } from 'react';
import {
  CheckCircle2,
  FileWarning,
  Play,
  RotateCcw,
} from 'lucide-react';
import { MistakeRecord } from '../../types/grammar';
import { normalizeEnglish, normalizeSindhi } from '../../utils/translationEvaluator';
import { TappableSentence } from '../TappableSentence';

interface MistakeNotebookViewProps {
  mistakes: MistakeRecord[];
  onResolveMistake: (id: string) => void;
  onAward: (params: { points: number; isCorrect: boolean; topic: string }) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

export const MistakeNotebookView: React.FC<MistakeNotebookViewProps> = ({
  mistakes,
  onResolveMistake,
  onAward,
  onTapWord,
  activeToken,
}) => {
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [retryInput, setRetryInput] = useState('');
  const [retryFeedback, setRetryFeedback] = useState<'correct' | 'try-again' | null>(null);
  const [showResolved, setShowResolved] = useState(false);

  const openMistakes = mistakes.filter((m) => !m.resolved);
  const visibleList = showResolved ? mistakes : openMistakes;

  const currentPracticeItem = openMistakes[practiceIdx % Math.max(1, openMistakes.length)];

  const handleRetrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPracticeItem) return;
    const isSd = /[\u0600-\u06FF]/.test(currentPracticeItem.correctAnswer);
    const norm = isSd ? normalizeSindhi : normalizeEnglish;
    const accepted = [
      currentPracticeItem.correctAnswer,
      ...(currentPracticeItem.retryData?.acceptedAnswers || []),
    ];
    const ok = accepted.some((ans) => norm(ans) === norm(retryInput));

    if (ok) {
      setRetryFeedback('correct');
      onResolveMistake(currentPracticeItem.id);
      onAward({ points: 15, isCorrect: true, topic: currentPracticeItem.topic });
    } else {
      setRetryFeedback('try-again');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
            Mistake Notebook
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">
            Every mistake is a helpful clue. Review clear English &amp; Sindhi corrections or practice only the items you missed.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowResolved((s) => !s)}
            className="min-h-[40px] rounded-xl border border-[#DFE4F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E5673] hover:text-[#14182B] cursor-pointer"
          >
            {showResolved ? 'Show Active Only' : `Show All (${mistakes.length})`}
          </button>
          {openMistakes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPracticeMode((p) => !p);
                setPracticeIdx(0);
                setRetryInput('');
                setRetryFeedback(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
            >
              <Play className="h-4 w-4" />
              <span>{practiceMode ? 'Back to Notebook List' : `Practice My Mistakes (${openMistakes.length})`}</span>
            </button>
          )}
        </div>
      </div>

      {practiceMode && currentPracticeItem ? (
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-6 space-y-5 max-w-2xl">
          <div className="flex items-center justify-between text-xs text-[#4E5673]">
            <span className="font-semibold text-[#4338CA]">
              Mistake Practice · {currentPracticeItem.topic}
            </span>
            <span className="tabular-nums">
              Item {(practiceIdx % openMistakes.length) + 1} of {openMistakes.length}
            </span>
          </div>

          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-1.5">
            <TappableSentence
              text={currentPracticeItem.questionPrompt}
              onTapWord={onTapWord}
              activeToken={activeToken}
              className="text-lg font-semibold text-[#14182B]"
            />
            <p className="text-xs text-[#4E5673]">
              Earlier answer: <span className="text-[#F43F5E]">{currentPracticeItem.studentAnswer}</span>
            </p>
          </div>

          <form onSubmit={handleRetrySubmit} className="space-y-3">
            <input
              type="text"
              dir="auto"
              value={retryInput}
              onChange={(e) => setRetryInput(e.target.value)}
              placeholder="Type the corrected answer..."
              className="w-full min-h-[48px] rounded-xl border border-[#DFE4F0] px-4 py-2.5 text-base focus:outline-none focus:border-[#4338CA]"
            />

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Check Correction
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeIdx((i) => i + 1);
                  setRetryInput('');
                  setRetryFeedback(null);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] px-4 py-2 text-xs font-semibold text-[#4E5673] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Next Mistake</span>
              </button>
            </div>
          </form>

          {retryFeedback && (
            <div
              className={`rounded-xl p-4 text-sm space-y-1.5 ${
                retryFeedback === 'correct'
                  ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]'
              }`}
            >
              <div className="font-bold">
                {retryFeedback === 'correct'
                  ? 'Great improvement! Marked resolved (+15 pts).'
                  : `Suggested answer: ${currentPracticeItem.correctAnswer}`}
              </div>
              <p className="text-xs">{currentPracticeItem.explanationEn}</p>
              <p dir="rtl" lang="sd" className="font-sindhi text-sm text-right">
                {currentPracticeItem.explanationSd}
              </p>
            </div>
          )}
        </div>
      ) : visibleList.length === 0 ? (
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-10 text-center space-y-2">
          <CheckCircle2 className="h-10 w-10 text-[#059669] mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#14182B]">
            Your Mistake Notebook is Clear
          </h2>
          <p className="text-sm text-[#4E5673] max-w-md mx-auto">
            As you practice translations, grammar games, and daily tests, any missed items are saved here automatically with bilingual explanations.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleList.map((m) => (
            <article
              key={m.id}
              className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-[#4E5673]">
                <div className="flex items-center gap-2">
                  <FileWarning className="h-4 w-4 text-[#F59E0B]" />
                  <span className="font-semibold text-[#4338CA]">{m.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{m.sessionLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{m.dateISO.slice(0, 10)}</span>
                </div>
                {m.resolved ? (
                  <span className="text-[#059669] font-semibold">Resolved</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onResolveMistake(m.id)}
                    className="text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
                  >
                    Mark as Understood
                  </button>
                )}
              </div>

              <div>
                <TappableSentence
                  text={m.questionPrompt}
                  onTapWord={onTapWord}
                  activeToken={activeToken}
                  className="text-base font-semibold text-[#14182B]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-3">
                  <div className="text-xs font-semibold text-[#9F1239]">Your Answer</div>
                  <p className="mt-1 text-[#14182B]">{m.studentAnswer}</p>
                </div>
                <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3">
                  <div className="text-xs font-semibold text-[#065F46]">Correct / Suggested Answer</div>
                  <p className="mt-1 font-semibold text-[#14182B]">{m.correctAnswer}</p>
                </div>
              </div>

              <div className="text-xs space-y-1 pt-1">
                <p className="text-[#14182B]">{m.explanationEn}</p>
                <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
                  {m.explanationSd}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
