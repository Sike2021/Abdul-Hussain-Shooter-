import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Search,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALL_GRAMMAR_MODULES } from '../../data/curriculumModulesPartB';
import { MASSIVE_SENTENCE_BANK } from '../../data/massiveSentenceBank';
import { VERB_DATABASE } from '../../data/verbDatabase';
import {
  BilingualText,
  GrammarModule,
  LessonResumeState,
  LessonUnit,
  MistakeRecord,
  ScoredSessionEntry,
  SentenceFormExamples,
  StudentState,
} from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';
import { glossSentenceWordByWord } from '../../utils/offlineSindhiModel';
import { TappableSentence } from '../TappableSentence';

interface LessonsViewProps {
  student: StudentState;
  onCompleteLesson: (lessonId: string, moduleId?: string, passModule?: boolean) => void;
  onAward: (params: { points: number; isCorrect: boolean; topic: string }) => void;
  onRecordMistake: (m: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => void;
  onUpdateResume?: (lessonProgress: LessonResumeState) => void;
  onRecordSessionScore?: (entry: Omit<ScoredSessionEntry, 'id' | 'dateISO'>) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

function isSentenceFormExamples(
  ex: SentenceFormExamples | BilingualText[]
): ex is SentenceFormExamples {
  return !Array.isArray(ex) && 'affirmative' in ex;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  student,
  onCompleteLesson,
  onAward,
  onRecordMistake,
  onUpdateResume,
  onRecordSessionScore,
  onTapWord,
  activeToken,
}) => {
  const savedLesson = student.resumeState?.lessonProgress;
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(
    savedLesson?.moduleId ?? null
  );
  const [selectedUnitIdx, setSelectedUnitIdx] = useState<number>(savedLesson?.unitIdx ?? 0);
  const [verbQuery, setVerbQuery] = useState('');
  const [verbFilter, setVerbFilter] = useState<'all' | 'regular' | 'irregular'>('all');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(
    savedLesson?.quizAnswers ?? {}
  );
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>(
    savedLesson?.quizSubmitted ?? {}
  );
  const [wordOnlyReader, setWordOnlyReader] = useState<boolean>(
    savedLesson?.wordOnlyReader ?? false
  );
  const [revealedExamples, setRevealedExamples] = useState<Record<string, boolean>>({});

  useEffect(() => {
    onUpdateResume?.({
      moduleId: selectedModuleId,
      unitIdx: selectedUnitIdx,
      quizAnswers,
      quizSubmitted,
      wordOnlyReader,
    });
  }, [selectedModuleId, selectedUnitIdx, quizAnswers, quizSubmitted, wordOnlyReader, onUpdateResume]);

  const activeModule: GrammarModule | undefined = ALL_GRAMMAR_MODULES.find(
    (m) => m.id === selectedModuleId
  );
  const safeUnitIdx = activeModule
    ? Math.min(selectedUnitIdx, Math.max(0, activeModule.units.length - 1))
    : 0;
  const activeUnit: LessonUnit | undefined = activeModule?.units[safeUnitIdx];
  const speechAvailable = isSpeechSupported();

  const relatedBankSentences = useMemo(() => {
    if (!activeUnit) return [];
    const unitKey = activeUnit.title.toLowerCase().split('(')[0].trim();
    const matches = MASSIVE_SENTENCE_BANK.filter((s) => {
      const t = s.topic.toLowerCase();
      const tf = s.tenseForm.toLowerCase();
      return (
        t.includes(unitKey) ||
        tf.includes(unitKey) ||
        unitKey.includes(t)
      );
    });
    return matches.slice(0, 6);
  }, [activeUnit]);

  const filteredVerbs = useMemo(() => {
    const q = verbQuery.trim().toLowerCase();
    return VERB_DATABASE.filter((v) => {
      if (verbFilter !== 'all' && v.type !== verbFilter) return false;
      if (!q) return true;
      return (
        v.v1.includes(q) ||
        v.v2.includes(q) ||
        v.v3.includes(q) ||
        v.meaningSd.includes(q) ||
        v.meaningEn.toLowerCase().includes(q)
      );
    });
  }, [verbQuery, verbFilter]);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (quizSubmitted[questionId]) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitPractice = (unit: LessonUnit, module: GrammarModule) => {
    const newSubmitted: Record<string, boolean> = {};
    let correctCount = 0;

    for (const q of unit.practice) {
      newSubmitted[q.id] = true;
      const chosen = quizAnswers[q.id];
      const isCorrect = chosen === q.correctIndex;
      if (isCorrect) correctCount += 1;

      if (chosen !== undefined && !quizSubmitted[q.id]) {
        onAward({
          points: isCorrect ? 10 : 0,
          isCorrect,
          topic: module.title,
        });
        if (!isCorrect) {
          onRecordMistake({
            source: 'lesson',
            topic: `${module.title} · ${unit.title}`,
            questionPrompt: q.questionEn,
            studentAnswer: q.options[chosen] ?? 'No selection',
            correctAnswer: q.options[q.correctIndex],
            explanationEn: q.explanationEn,
            explanationSd: q.explanationSd,
            sessionLabel: 'Lesson Practice',
            retryData: {
              type: 'mcq',
              options: q.options,
              correctIndex: q.correctIndex,
            },
          });
        }
      }
    }

    setQuizSubmitted((prev) => ({ ...prev, ...newSubmitted }));

    onRecordSessionScore?.({
      mode: 'lesson',
      label: `${module.title} · ${unit.title}`,
      score: correctCount * 10,
      correct: correctCount,
      total: unit.practice.length,
    });

    const allDoneInModule = module.units.every(
      (u) => u.id === unit.id || student.completedLessonIds.includes(u.id)
    );
    const passedThisUnit = correctCount >= Math.ceil(unit.practice.length * 0.5);
    if (passedThisUnit) {
      onCompleteLesson(unit.id, module.id, allDoneInModule);
    }
  };

  if (!activeModule || !activeUnit) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
              Grammar Curriculum (12 Modules)
            </h1>
            <p className="mt-1 text-sm text-[#4E5673]">
              Each module explains grammar in simple English and natural Arabic-script Sindhi with examples, formulas, and practice.
            </p>
          </div>
          <div className="text-xs font-medium text-[#4E5673] tabular-nums">
            {student.passedModuleIds.length} / {ALL_GRAMMAR_MODULES.length} modules mastered
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_GRAMMAR_MODULES.map((mod) => {
            const doneCount = mod.units.filter((u) =>
              student.completedLessonIds.includes(u.id)
            ).length;
            const pct = Math.round((doneCount / mod.units.length) * 100);
            const passed = student.passedModuleIds.includes(mod.id);

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setSelectedModuleId(mod.id);
                  setSelectedUnitIdx(0);
                }}
                className="text-left rounded-2xl border border-[#DFE4F0] bg-white p-5 hover:border-[#4338CA] transition flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#4338CA] tabular-nums">
                      Module {String(mod.number).padStart(2, '0')}
                    </span>
                    <span className={passed ? 'text-[#059669] font-semibold' : 'text-[#4E5673]'}>
                      {passed ? 'Mastered' : `${doneCount}/${mod.units.length} lessons`}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-[#14182B]">
                    {mod.title}
                  </h2>
                  <p dir="rtl" lang="sd" className="mt-1 font-sindhi text-base text-[#4338CA] text-right">
                    {mod.titleSd}
                  </p>
                  <p className="mt-2 text-sm text-[#4E5673] leading-relaxed">
                    {mod.subtitleEn}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EEF1F8]">
                  <div className="h-1.5 w-full rounded-full bg-[#EEF1F8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4338CA] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const allAnswered = activeUnit.practice.every((q) => quizAnswers[q.id] !== undefined);
  const unitAlreadySubmitted = activeUnit.practice.every((q) => quizSubmitted[q.id]);

  return (
    <div className="space-y-6">
      {/* Back & Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedModuleId(null)}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#4338CA] hover:underline self-start cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>All 12 Modules</span>
        </button>

        <div className="text-xs text-[#4E5673] tabular-nums">
          Module {activeModule.number} · Lesson {selectedUnitIdx + 1} of {activeModule.units.length}
        </div>
      </div>

      {/* Unit Selector Tabs (especially handy for all 12 tenses in Module 1 and 4 families in Module 12) */}
      {activeModule.units.length > 1 && (
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#EEF1F8] border border-[#DFE4F0]">
          {activeModule.units.map((u, idx) => {
            const done = student.completedLessonIds.includes(u.id);
            const active = idx === selectedUnitIdx;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUnitIdx(idx)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-[#4338CA] text-white shadow-xs'
                    : 'bg-white/80 text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                {done && <CheckCircle2 className={`h-3.5 w-3.5 ${active ? 'text-white' : 'text-[#059669]'}`} />}
                <span className="truncate max-w-[200px]">{u.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Lesson Core Card */}
      <article className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-7 space-y-6">
        <div>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="font-display text-2xl font-bold text-[#14182B]">{activeUnit.title}</h1>
            <span className="text-xs font-semibold text-[#059669]">
              {student.completedLessonIds.includes(activeUnit.id) ? 'Completed' : 'In Progress'}
            </span>
          </div>
          <p dir="rtl" lang="sd" className="mt-1 font-sindhi text-xl font-semibold text-[#4338CA] text-right">
            {activeUnit.titleSd}
          </p>
        </div>

        {/* Meaning & When/Why Used (English first, then Sindhi) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
            <div className="text-xs font-semibold text-[#4338CA]">When &amp; Why to Use It</div>
            <p className="mt-1.5 text-sm text-[#14182B] leading-relaxed">{activeUnit.whenAndWhyEn}</p>
          </div>
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
            <div className="text-xs font-semibold text-[#4338CA]">سنڌي وضاحت (Sindhi Explanation)</div>
            <p dir="rtl" lang="sd" className="mt-1.5 font-sindhi text-base text-[#14182B] text-right">
              {activeUnit.whenAndWhySd}
            </p>
          </div>
        </div>

        {/* Formula Block */}
        <div className="rounded-xl bg-[#14182B] text-white p-4 space-y-2">
          <div className="text-xs font-medium text-[#F59E0B]">Sentence Formula</div>
          <div className="font-mono text-sm md:text-base">{activeUnit.formulaEn}</div>
          {activeUnit.formulaDetails && (
            <div className="pt-2 mt-2 border-t border-white/15 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono text-white/85">
              <div><strong>Affirmative:</strong> {activeUnit.formulaDetails.affirmative}</div>
              <div><strong>Negative:</strong> {activeUnit.formulaDetails.negative}</div>
              <div><strong>Interrogative:</strong> {activeUnit.formulaDetails.interrogative}</div>
              <div><strong>Neg-Interrogative:</strong> {activeUnit.formulaDetails.negativeInterrogative}</div>
              <div className="md:col-span-2"><strong>WH-Question:</strong> {activeUnit.formulaDetails.whQuestion}</div>
            </div>
          )}
        </div>

        {/* Subject-Wise Rules Table */}
        {activeUnit.subjectRules && activeUnit.subjectRules.length > 0 && (
          <div>
            <h2 className="font-display text-base font-bold text-[#14182B] mb-2.5">
              Subject-Wise Rules &amp; Helping Verbs
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[#DFE4F0]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8F9FC] border-b border-[#DFE4F0] text-xs text-[#4E5673]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Subject Group</th>
                    <th className="py-2.5 px-3 font-semibold">Helping Verb</th>
                    <th className="py-2.5 px-3 font-semibold">Verb Form</th>
                    <th className="py-2.5 px-3 font-semibold">Example (Tap Words)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F8]">
                  {activeUnit.subjectRules.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-2.5 px-3 font-medium text-[#14182B]">{row.subjectGroup}</td>
                      <td className="py-2.5 px-3 font-mono text-xs text-[#4338CA]">{row.helpingVerb}</td>
                      <td className="py-2.5 px-3 text-xs text-[#4E5673]">{row.verbForm}</td>
                      <td className="py-2.5 px-3">
                        <TappableSentence
                          text={row.exampleEn}
                          lang="en"
                          onTapWord={onTapWord}
                          activeToken={activeToken}
                          className="text-sm font-medium text-[#14182B]"
                        />
                        <div dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right mt-1">
                          {row.exampleSd}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Examples (Tappable + Word-Meaning Reader Mode!) */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#14182B]">
              {wordOnlyReader
                ? 'Word-by-Word Lesson Reader (Offline Sindhi Meanings Only)'
                : 'Examples (Tap any word for Sindhi meaning & grammar)'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setWordOnlyReader((w) => !w);
                setRevealedExamples({});
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold border transition self-start sm:self-auto cursor-pointer ${
                wordOnlyReader
                  ? 'bg-[#4338CA] text-white border-[#4338CA]'
                  : 'bg-[#EEF1F8] text-[#14182B] border-[#DFE4F0] hover:border-[#4338CA]'
              }`}
            >
              <BookOpenCheck className="h-4 w-4" />
              <span>
                {wordOnlyReader
                  ? 'Reading Word Meanings Only (On)'
                  : 'Read With Word Meanings Only'}
              </span>
            </button>
          </div>

          {wordOnlyReader && (
            <p className="text-xs text-[#4E5673] bg-[#EEF1F8]/70 border border-[#DFE4F0] rounded-xl px-3.5 py-2.5">
              Whole-sentence Sindhi translations are hidden so you can practice reading each English word using its offline Sindhi meaning card. Tap any card for deep grammar, or reveal the full sentence after reading.
            </p>
          )}

          {isSentenceFormExamples(activeUnit.examples) ? (
            <div className="grid grid-cols-1 gap-2.5">
              {(
                [
                  ['Affirmative', activeUnit.examples.affirmative],
                  ['Negative', activeUnit.examples.negative],
                  ['Interrogative', activeUnit.examples.interrogative],
                  ['Negative-Interrogative', activeUnit.examples.negativeInterrogative],
                  ['WH-Question', activeUnit.examples.whQuestion],
                ] as const
              ).map(([label, item]) => {
                const exKey = `${activeUnit.id}-${label}`;
                const isRevealed = Boolean(revealedExamples[exKey]);
                const glosses = wordOnlyReader ? glossSentenceWordByWord(item.en) : [];

                return (
                  <div
                    key={label}
                    className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-[#4338CA] mb-0.5">{label}</div>
                        <TappableSentence
                          text={item.en}
                          lang="en"
                          onTapWord={onTapWord}
                          activeToken={activeToken}
                          className="text-sm md:text-base font-medium text-[#14182B]"
                        />
                      </div>

                      {!wordOnlyReader ? (
                        <TappableSentence
                          text={item.sd}
                          lang="sd"
                          onTapWord={onTapWord}
                          activeToken={activeToken}
                          className="text-base text-[#4E5673]"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedExamples((prev) => ({
                              ...prev,
                              [exKey]: !prev[exKey],
                            }))
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DFE4F0] bg-white px-3 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] self-start md:self-center shrink-0 cursor-pointer"
                        >
                          {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          <span>{isRevealed ? 'Hide Full Sentence' : 'Reveal Full Sentence'}</span>
                        </button>
                      )}
                    </div>

                    {wordOnlyReader && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {glosses.map((wg, wi) => (
                          <button
                            key={wi}
                            type="button"
                            onClick={() => onTapWord(wg.cleaned, item.en, wg.sourceLang)}
                            className="min-h-[54px] min-w-[66px] rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1.5 text-center hover:border-[#4338CA] cursor-pointer flex flex-col items-center justify-center"
                          >
                            <span className="text-xs font-bold text-[#14182B]">{wg.original}</span>
                            <span
                              dir="rtl"
                              lang="sd"
                              className={`font-sindhi text-xs font-semibold ${
                                wg.found ? 'text-[#4338CA]' : 'text-[#4E5673]'
                              }`}
                            >
                              {wg.meaning}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {wordOnlyReader && isRevealed && (
                      <div className="pt-2 border-t border-[#DFE4F0]">
                        <TappableSentence
                          text={item.sd}
                          lang="sd"
                          onTapWord={onTapWord}
                          activeToken={activeToken}
                          className="text-base text-[#059669]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeUnit.examples.map((ex, i) => {
                const exKey = `${activeUnit.id}-ex-${i}`;
                const isRevealed = Boolean(revealedExamples[exKey]);
                const glosses = wordOnlyReader ? glossSentenceWordByWord(ex.en) : [];

                return (
                  <div
                    key={i}
                    className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <TappableSentence
                        text={ex.en}
                        lang="en"
                        onTapWord={onTapWord}
                        activeToken={activeToken}
                        className="text-sm md:text-base font-medium text-[#14182B]"
                      />
                      {wordOnlyReader && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedExamples((prev) => ({
                              ...prev,
                              [exKey]: !prev[exKey],
                            }))
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DFE4F0] bg-white px-3 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] self-start shrink-0 cursor-pointer"
                        >
                          {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          <span>{isRevealed ? 'Hide Full Sentence' : 'Reveal Full Sentence'}</span>
                        </button>
                      )}
                    </div>

                    {wordOnlyReader && (
                      <div className="flex flex-wrap gap-1.5">
                        {glosses.map((wg, wi) => (
                          <button
                            key={wi}
                            type="button"
                            onClick={() => onTapWord(wg.cleaned, ex.en, wg.sourceLang)}
                            className="min-h-[54px] min-w-[66px] rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1.5 text-center hover:border-[#4338CA] cursor-pointer flex flex-col items-center justify-center"
                          >
                            <span className="text-xs font-bold text-[#14182B]">{wg.original}</span>
                            <span
                              dir="rtl"
                              lang="sd"
                              className={`font-sindhi text-xs font-semibold ${
                                wg.found ? 'text-[#4338CA]' : 'text-[#4E5673]'
                              }`}
                            >
                              {wg.meaning}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {(!wordOnlyReader || isRevealed) && (
                      <TappableSentence
                        text={ex.sd}
                        lang="sd"
                        onTapWord={onTapWord}
                        activeToken={activeToken}
                        className={`text-base ${wordOnlyReader ? 'text-[#059669] pt-1 border-t border-[#DFE4F0]' : 'text-[#4E5673]'}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Extra Notes if present */}
        {(activeUnit.notesEn || activeUnit.notesSd) && (
          <div className="rounded-xl border border-[#DFE4F0] bg-[#FFFBEB] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#B45309]">Key Grammar Comparisons &amp; Rules</div>
            {activeUnit.notesEn?.map((n, i) => (
              <p key={i} className="text-sm text-[#14182B]">{n}</p>
            ))}
            {activeUnit.notesSd?.map((n, i) => (
              <p key={i} dir="rtl" lang="sd" className="font-sindhi text-base text-[#14182B] text-right">
                {n}
              </p>
            ))}
          </div>
        )}

        {/* Common Mistakes */}
        {activeUnit.commonMistakes.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="font-display text-base font-bold text-[#14182B] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#F43F5E]" />
              <span>Common Mistakes to Avoid</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeUnit.commonMistakes.map((cm, idx) => (
                <div key={idx} className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3.5 text-sm space-y-1.5">
                  <div className="text-[#BE123C] line-through font-medium">{cm.wrong}</div>
                  <div className="text-[#059669] font-semibold">Correct: {cm.right}</div>
                  <p className="text-xs text-[#14182B]">{cm.whyEn}</p>
                  <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
                    {cm.whySd}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Module 4 Special Feature: Searchable Verb Forms Explorer */}
        {activeModule.id === 'mod-4-verb-forms' && (
          <div className="pt-4 border-t border-[#DFE4F0] space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#14182B]">
                  Searchable Verb Forms Explorer (V1–V5)
                </h2>
                <p className="text-xs text-[#4E5673]">
                  Search by English verb or Sindhi meaning. Tap any example word to inspect it.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="h-4 w-4 text-[#4E5673] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={verbQuery}
                    onChange={(e) => setVerbQuery(e.target.value)}
                    placeholder="Search verb (go, لکڻ...)"
                    className="min-h-[44px] pl-9 pr-3 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] text-sm focus:outline-none focus:border-[#4338CA]"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8]">
                  {(['all', 'regular', 'irregular'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setVerbFilter(t)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        verbFilter === t ? 'bg-white text-[#14182B] shadow-xs' : 'text-[#4E5673]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#DFE4F0]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8F9FC] border-b border-[#DFE4F0] text-xs text-[#4E5673]">
                  <tr>
                    <th className="py-2.5 px-3">V1</th>
                    <th className="py-2.5 px-3">V2</th>
                    <th className="py-2.5 px-3">V3</th>
                    <th className="py-2.5 px-3">V4</th>
                    <th className="py-2.5 px-3">V5</th>
                    <th className="py-2.5 px-3">English Meaning</th>
                    <th className="py-2.5 px-3 text-right">Sindhi Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F8]">
                  {filteredVerbs.map((v) => (
                    <tr key={v.v1} className="hover:bg-[#F8F9FC]">
                      <td className="py-2.5 px-3 font-semibold text-[#4338CA]">
                        <div className="flex items-center gap-1.5">
                          <span>{v.v1}</span>
                          {speechAvailable && (
                            <button
                              type="button"
                              onClick={() => speakWordOffline(v.v1, 0.85)}
                              className="text-[#4E5673] hover:text-[#4338CA] cursor-pointer"
                              aria-label={`Listen ${v.v1}`}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs">{v.v2}</td>
                      <td className="py-2.5 px-3 font-mono text-xs">{v.v3}</td>
                      <td className="py-2.5 px-3 font-mono text-xs">{v.v4}</td>
                      <td className="py-2.5 px-3 font-mono text-xs">{v.v5}</td>
                      <td className="py-2.5 px-3 text-xs text-[#4E5673]">{v.meaningEn}</td>
                      <td dir="rtl" lang="sd" className="py-2.5 px-3 font-sindhi text-base font-semibold text-right text-[#14182B]">
                        {v.meaningSd}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Extra Sentences from 3,700+ Sentence Bank */}
        {relatedBankSentences.length > 0 && (
          <div className="pt-4 border-t border-[#DFE4F0] space-y-3">
            <h2 className="font-display text-base font-bold text-[#14182B]">
              More Sentences &amp; Meanings for This Topic
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {relatedBankSentences.map((sent) => (
                <div
                  key={sent.id}
                  className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                    <span className="font-semibold text-[#4338CA]">{sent.tenseForm}</span>
                    {speechAvailable && (
                      <button
                        type="button"
                        onClick={() => speakWordOffline(sent.en, 0.85)}
                        className="text-[#4338CA] hover:opacity-80 cursor-pointer"
                        aria-label={`Listen ${sent.en}`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <TappableSentence
                    text={sent.en}
                    lang="en"
                    onTapWord={onTapWord}
                    activeToken={activeToken}
                    className="text-sm font-semibold text-[#14182B]"
                  />
                  <div className="pt-1.5 border-t border-[#DFE4F0]">
                    <TappableSentence
                      text={sent.sd}
                      lang="sd"
                      onTapWord={onTapWord}
                      activeToken={activeToken}
                      className="text-sm text-[#4E5673]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Unit Practice Questions */}
        <div className="pt-4 border-t border-[#DFE4F0] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#14182B] flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#4338CA]" />
              <span>Practice Check</span>
            </h2>
            <div className="flex items-center gap-3 text-xs text-[#4E5673] tabular-nums">
              {unitAlreadySubmitted && (
                <span className="inline-flex items-center gap-1 font-bold text-[#059669]">
                  <Trophy className="h-3.5 w-3.5" />
                  Score:{' '}
                  {activeUnit.practice.filter((q) => quizAnswers[q.id] === q.correctIndex).length * 10} /{' '}
                  {activeUnit.practice.length * 10} pts
                </span>
              )}
              <span>10 pts per correct answer</span>
            </div>
          </div>

          {activeUnit.practice.map((q) => {
            const chosen = quizAnswers[q.id];
            const submitted = quizSubmitted[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <div key={q.id} className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-3">
                <TappableSentence
                  text={q.questionEn}
                  lang="en"
                  onTapWord={onTapWord}
                  activeToken={activeToken}
                  className="font-semibold text-sm md:text-base text-[#14182B]"
                />
                <div dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">
                  {q.questionSd}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => {
                    const selected = chosen === idx;
                    let cls = 'border-[#DFE4F0] bg-white text-[#14182B] hover:border-[#4338CA]';
                    if (submitted) {
                      if (idx === q.correctIndex) {
                        cls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-semibold';
                      } else if (selected && idx !== q.correctIndex) {
                        cls = 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]';
                      }
                    } else if (selected) {
                      cls = 'border-[#4338CA] bg-[#4338CA] text-white font-semibold';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, idx)}
                        className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-sm transition cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    className={`rounded-xl p-3 text-xs space-y-1 ${
                      isCorrect ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-[#FFF1F2] text-[#9F1239]'
                    }`}
                  >
                    <div className="font-bold">
                      {isCorrect ? 'Correct (+10 pts)' : 'Needs review — recorded in Mistake Notebook'}
                    </div>
                    <p>{q.explanationEn}</p>
                    <p dir="rtl" lang="sd" className="font-sindhi text-sm text-right">
                      {q.explanationSd}
                    </p>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {!unitAlreadySubmitted ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => handleSubmitPractice(activeUnit, activeModule)}
                className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] disabled:opacity-45 cursor-pointer transition"
              >
                Check Practice &amp; Mark Complete
              </button>
            ) : (
              <div className="flex items-center gap-3">
                {selectedUnitIdx < activeModule.units.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSelectedUnitIdx((i) => i + 1)}
                    className="min-h-[44px] rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer transition"
                  >
                    Next Lesson in Module
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedModuleId(null)}
                    className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    Back to All Modules
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
};
