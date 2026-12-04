import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Play,
  RotateCcw,
  Share2,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALL_GRAMMAR_MODULES } from '../../data/curriculumModulesPartB';
import { TRANSLATION_ARENA_BANK } from '../../data/translationArenaData';
import {
  DailyTestRecord,
  DailyTestResumeState,
  DailyTestSavedItem,
  LanguageDirection,
  LearnedQuizRecord,
  LearnedSentenceRecord,
  MistakeRecord,
  NavSection,
  ScoredSessionEntry,
  TranslationQuestion,
} from '../../types/grammar';
import {
  downloadReportCardPng,
  generateDailyTestReportCanvas,
  shareReportCardPng,
  TeacherReportItem,
  TeacherReportPayload,
} from '../../utils/reportCardImage';
import {
  build7030Set,
  evaluateTranslationLocal,
  get7030Distribution,
} from '../../utils/translationEvaluator';
import { speakWordOffline } from '../../utils/offlinePronunciation';
import { learnedSentenceToTranslationQuestion } from '../../utils/tutorApi';
import { TappableSentence } from '../TappableSentence';

interface DailyTestViewProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  learnedSentences?: LearnedSentenceRecord[];
  learnedQuizzes?: LearnedQuizRecord[];
  savedSession?: DailyTestResumeState;
  bestDailyTestScore?: number;
  onUpdateResume?: (session: DailyTestResumeState | undefined) => void;
  onRecordSessionScore?: (entry: Omit<ScoredSessionEntry, 'id' | 'dateISO'>) => void;
  onAward: (params: {
    points: number;
    isCorrect: boolean;
    topic: string;
    direction?: LanguageDirection;
  }) => void;
  onRecordMistake: (m: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => void;
  onRecordDailyTest: (rec: DailyTestRecord) => void;
  onNavigate: (section: NavSection) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

type FocusCategory =
  | '70/30 Translation'
  | 'Different Translations Mix'
  | 'Saved Online Learnings'
  | 'Tenses'
  | 'Helping Verbs'
  | 'Modal Verbs'
  | 'Verb Forms'
  | 'Narration'
  | 'Voice'
  | 'Mixed Grammar';

interface UnifiedTestItem {
  id: string;
  kind: 'translation' | 'mcq';
  topic: string;
  prompt: string;
  promptSd?: string;
  translationItem?: TranslationQuestion;
  options?: string[];
  correctIndex?: number;
  explanationEn: string;
  explanationSd: string;
}

const FOCUS_OPTIONS: FocusCategory[] = [
  '70/30 Translation',
  'Different Translations Mix',
  'Saved Online Learnings',
  'Tenses',
  'Helping Verbs',
  'Modal Verbs',
  'Verb Forms',
  'Narration',
  'Voice',
  'Mixed Grammar',
];

export const DailyTestView: React.FC<DailyTestViewProps> = ({
  studentName,
  onChangeStudentName,
  learnedSentences = [],
  learnedQuizzes = [],
  savedSession,
  bestDailyTestScore = 0,
  onUpdateResume,
  onRecordSessionScore,
  onAward,
  onRecordMistake,
  onRecordDailyTest,
  onNavigate,
  onTapWord,
  activeToken,
}) => {
  const hasActiveSaved = Boolean(
    savedSession && savedSession.phase === 'active' && savedSession.items.length > 0
  );

  const [focus, setFocus] = useState<FocusCategory>(
    hasActiveSaved && FOCUS_OPTIONS.includes(savedSession!.focus as FocusCategory)
      ? (savedSession!.focus as FocusCategory)
      : '70/30 Translation'
  );
  const [questionCount, setQuestionCount] = useState<number>(
    hasActiveSaved ? savedSession!.questionCount : 10
  );
  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>(
    hasActiveSaved ? 'active' : 'setup'
  );
  const [items, setItems] = useState<UnifiedTestItem[]>(() => {
    if (!hasActiveSaved || !savedSession) return [];
    const learnedTransPool = learnedSentences.map((s, i) =>
      learnedSentenceToTranslationQuestion(s, i)
    );
    const transLookup = [...learnedTransPool, ...TRANSLATION_ARENA_BANK];
    return savedSession.items.map((si) => ({
      id: si.id,
      kind: si.kind,
      topic: si.topic,
      prompt: si.prompt,
      promptSd: si.promptSd,
      translationItem:
        si.kind === 'translation'
          ? transLookup.find((tq) => tq.id === (si.translationQuestionId || si.id))
          : undefined,
      options: si.options,
      correctIndex: si.correctIndex,
      explanationEn: si.explanationEn,
      explanationSd: si.explanationSd,
    }));
  });
  const [idx, setIdx] = useState(hasActiveSaved ? savedSession!.idx : 0);
  const [answerText, setAnswerText] = useState(hasActiveSaved ? savedSession!.answerText : '');
  const [pickedOption, setPickedOption] = useState<number | null>(
    hasActiveSaved ? savedSession!.pickedOption : null
  );
  const [itemOutcome, setItemOutcome] = useState<{
    status: 'correct' | 'partial' | 'review' | 'incorrect';
    points: number;
    feedbackEn: string;
    feedbackSd: string;
    correctAnswer: string;
  } | null>(null);
  const [results, setResults] = useState<
    Array<{
      topic: string;
      prompt: string;
      studentAnswer: string;
      correctAnswer: string;
      status: 'correct' | 'partial' | 'review' | 'incorrect';
      points: number;
    }>
  >(hasActiveSaved ? savedSession!.results : []);
  const [reportPreviewUrl, setReportPreviewUrl] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [showPromptMeanings, setShowPromptMeanings] = useState(false);

  const distInfo = get7030Distribution(questionCount);

  useEffect(() => {
    if (phase === 'active' && items.length > 0) {
      const savedItems: DailyTestSavedItem[] = items.map((it) => ({
        id: it.id,
        kind: it.kind,
        topic: it.topic,
        prompt: it.prompt,
        promptSd: it.promptSd,
        translationQuestionId: it.translationItem?.id,
        options: it.options,
        correctIndex: it.correctIndex,
        explanationEn: it.explanationEn,
        explanationSd: it.explanationSd,
      }));
      onUpdateResume?.({
        focus,
        questionCount,
        phase,
        idx,
        answerText,
        pickedOption,
        items: savedItems,
        results,
      });
    } else if (phase !== 'active') {
      onUpdateResume?.(undefined);
    }
  }, [phase, focus, questionCount, idx, answerText, pickedOption, items, results, onUpdateResume]);

  const buildReportPayload = (): TeacherReportPayload => {
    const correctCount = results.filter((r) => r.status === 'correct').length;
    const partialCount = results.filter(
      (r) => r.status === 'partial' || r.status === 'review'
    ).length;
    const incorrectCount = results.filter((r) => r.status === 'incorrect').length;
    const totalPoints = results.reduce((s, r) => s + r.points, 0);
    const topicsToRevise = Array.from(
      new Set(results.filter((r) => r.status !== 'correct').map((r) => r.topic))
    );
    const reportItems: TeacherReportItem[] = results.map((r) => ({
      prompt: r.prompt,
      studentAnswer: r.studentAnswer,
      correctAnswer: r.correctAnswer,
      status: r.status,
      points: r.points,
    }));

    return {
      studentName: studentName || 'Student Learner',
      dateISO: new Date().toISOString().slice(0, 10),
      topicFocus: focus,
      totalQuestions: items.length,
      correctCount,
      partialCount,
      incorrectCount,
      totalPoints,
      topicsToRevise,
      items: reportItems,
    };
  };

  useEffect(() => {
    if (phase !== 'summary' || results.length === 0) return;
    let active = true;
    generateDailyTestReportCanvas(buildReportPayload())
      .then((canvas) => {
        if (active) {
          setReportPreviewUrl(canvas.toDataURL('image/png'));
        }
      })
      .catch(() => {
        if (active) setReportPreviewUrl(null);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, studentName]);

  const startTest = () => {
    let built: UnifiedTestItem[] = [];
    const learnedTransPool = learnedSentences.map((s, i) =>
      learnedSentenceToTranslationQuestion(s, i)
    );
    const mergedTransPool = [...learnedTransPool, ...TRANSLATION_ARENA_BANK];

    if (
      focus === '70/30 Translation' ||
      focus === 'Different Translations Mix' ||
      focus === 'Saved Online Learnings'
    ) {
      const sourcePool =
        focus === 'Saved Online Learnings' && learnedTransPool.length > 0
          ? [...learnedTransPool, ...TRANSLATION_ARENA_BANK]
          : focus === 'Different Translations Mix'
            ? [...mergedTransPool].sort(() => Math.random() - 0.5)
            : mergedTransPool;
      const set = build7030Set(sourcePool, questionCount);
      const transItems: UnifiedTestItem[] = set.items.map((q) => ({
        id: q.id,
        kind: 'translation',
        topic: q.topic,
        prompt: q.prompt,
        translationItem: q,
        explanationEn: q.explanationEn,
        explanationSd: q.explanationSd,
      }));
      if (focus === 'Saved Online Learnings' && learnedQuizzes.length > 0) {
        const quizItems: UnifiedTestItem[] = learnedQuizzes.slice(0, Math.ceil(questionCount / 2)).map((q) => ({
          id: q.id,
          kind: 'mcq',
          topic: q.topic,
          prompt: q.questionEn,
          promptSd: q.questionSd,
          options: q.options,
          correctIndex: q.correctIndex,
          explanationEn: q.explanationEn,
          explanationSd: q.explanationSd,
        }));
        built = [...quizItems, ...transItems].slice(0, questionCount);
      } else {
        built = transItems;
      }
    } else {
      const moduleMap: Record<string, string[]> = {
        Tenses: ['mod-1-tenses'],
        'Helping Verbs': ['mod-2-helping-verbs'],
        'Modal Verbs': ['mod-3-modals'],
        'Verb Forms': ['mod-4-verb-forms'],
        Narration: ['mod-5-narration'],
        Voice: ['mod-6-voice'],
        'Mixed Grammar': ALL_GRAMMAR_MODULES.map((m) => m.id),
      };
      const targetIds = moduleMap[focus] || [];
      const mcqPool: UnifiedTestItem[] = [];
      if (focus === 'Mixed Grammar') {
        for (const q of learnedQuizzes) {
          mcqPool.push({
            id: q.id,
            kind: 'mcq',
            topic: q.topic,
            prompt: q.questionEn,
            promptSd: q.questionSd,
            options: q.options,
            correctIndex: q.correctIndex,
            explanationEn: q.explanationEn,
            explanationSd: q.explanationSd,
          });
        }
      }
      for (const mod of ALL_GRAMMAR_MODULES) {
        if (!targetIds.includes(mod.id)) continue;
        for (const u of mod.units) {
          for (const q of u.practice) {
            mcqPool.push({
              id: q.id,
              kind: 'mcq',
              topic: mod.title,
              prompt: q.questionEn,
              promptSd: q.questionSd,
              options: q.options,
              correctIndex: q.correctIndex,
              explanationEn: q.explanationEn,
              explanationSd: q.explanationSd,
            });
          }
        }
      }
      const transSup = build7030Set(
        mergedTransPool,
        Math.max(3, Math.ceil(questionCount * 0.5))
      ).items.map((q) => ({
        id: q.id,
        kind: 'translation' as const,
        topic: q.topic,
        prompt: q.prompt,
        translationItem: q,
        explanationEn: q.explanationEn,
        explanationSd: q.explanationSd,
      }));
      const combined = [...mcqPool, ...transSup];
      for (let i = 0; i < questionCount; i++) {
        built.push(combined[i % combined.length]);
      }
    }

    setItems(built);
    setIdx(0);
    setResults([]);
    setAnswerText('');
    setPickedOption(null);
    setItemOutcome(null);
    setReportPreviewUrl(null);
    setSaveMessage(null);
    setShowPromptMeanings(false);
    setPhase('active');
  };

  const submitCurrent = () => {
    const cur = items[idx];
    if (!cur || itemOutcome) return;

    if (cur.kind === 'translation' && cur.translationItem) {
      const evalRes = evaluateTranslationLocal(cur.translationItem, answerText);
      const pass = evalRes.status === 'correct' || evalRes.status === 'review';
      onAward({
        points: evalRes.pointsEarned,
        isCorrect: pass,
        topic: cur.topic,
        direction: cur.translationItem.direction,
      });
      if (evalRes.status === 'incorrect' || evalRes.status === 'partial') {
        onRecordMistake({
          source: 'daily-test',
          topic: cur.topic,
          questionPrompt: cur.prompt,
          studentAnswer: evalRes.studentAnswer || '(blank)',
          correctAnswer: evalRes.correctedAnswer,
          explanationEn: evalRes.explanationEn,
          explanationSd: evalRes.explanationSd,
          sessionLabel: `Daily Test (${focus})`,
        });
      }
      setItemOutcome({
        status: evalRes.status,
        points: evalRes.pointsEarned,
        feedbackEn: evalRes.feedbackEn,
        feedbackSd: evalRes.feedbackSd,
        correctAnswer: evalRes.correctedAnswer,
      });
      setResults((r) => [
        ...r,
        {
          topic: cur.topic,
          prompt: cur.prompt,
          studentAnswer: evalRes.studentAnswer || '(blank)',
          correctAnswer: evalRes.correctedAnswer,
          status: evalRes.status,
          points: evalRes.pointsEarned,
        },
      ]);
    } else if (cur.kind === 'mcq' && cur.options && cur.correctIndex !== undefined) {
      if (pickedOption === null) return;
      const ok = pickedOption === cur.correctIndex;
      const pts = ok ? 10 : 0;
      const chosenStr = cur.options[pickedOption];
      const correctStr = cur.options[cur.correctIndex];
      onAward({ points: pts, isCorrect: ok, topic: cur.topic });
      if (!ok) {
        onRecordMistake({
          source: 'daily-test',
          topic: cur.topic,
          questionPrompt: cur.prompt,
          studentAnswer: chosenStr,
          correctAnswer: correctStr,
          explanationEn: cur.explanationEn,
          explanationSd: cur.explanationSd,
          sessionLabel: `Daily Test (${focus})`,
        });
      }
      setItemOutcome({
        status: ok ? 'correct' : 'incorrect',
        points: pts,
        feedbackEn: ok ? 'Correct!' : 'Review the explanation below.',
        feedbackSd: ok ? 'صحيح!' : 'هيٺ ڏنل وضاحت پڙهو.',
        correctAnswer: correctStr,
      });
      setResults((r) => [
        ...r,
        {
          topic: cur.topic,
          prompt: cur.prompt,
          studentAnswer: chosenStr,
          correctAnswer: correctStr,
          status: ok ? 'correct' : 'incorrect',
          points: pts,
        },
      ]);
    }
  };

  const nextStep = () => {
    if (idx + 1 >= items.length) {
      const correctCount = results.filter((r) => r.status === 'correct').length;
      const partialCount = results.filter(
        (r) => r.status === 'partial' || r.status === 'review'
      ).length;
      const incorrectCount = results.filter((r) => r.status === 'incorrect').length;
      const reviseSet = Array.from(
        new Set(results.filter((r) => r.status !== 'correct').map((r) => r.topic))
      );
      const sdCount = items.filter((i) => i.translationItem?.direction === 'sd-to-en').length;
      const enCount = items.filter((i) => i.translationItem?.direction === 'en-to-sd').length;

      const totalTestPts = results.reduce((s, r) => s + r.points, 0);
      onRecordDailyTest({
        id: `dt-${Date.now()}`,
        dateISO: new Date().toISOString().slice(0, 10),
        topicFocus: focus,
        totalQuestions: items.length,
        sdToEnCount: sdCount,
        enToSdCount: enCount,
        correctCount,
        partialCount,
        incorrectCount,
        reviewCount: results.filter((r) => r.status === 'review').length,
        pointsEarned: totalTestPts,
        topicsToRevise: reviseSet,
      });
      onRecordSessionScore?.({
        mode: 'daily-test',
        label: `Daily Test · ${focus}`,
        score: totalTestPts,
        correct: correctCount,
        total: items.length,
      });
      setPhase('summary');
    } else {
      setIdx((i) => i + 1);
      setAnswerText('');
      setPickedOption(null);
      setItemOutcome(null);
      setShowPromptMeanings(false);
    }
  };

  const handleSavePng = async () => {
    await downloadReportCardPng(buildReportPayload());
    setSaveMessage('Report Card PNG saved! Send or show it to your teacher.');
  };

  const handleSharePng = async () => {
    const mode = await shareReportCardPng(buildReportPayload());
    setSaveMessage(
      mode === 'shared'
        ? 'Report Card shared with your teacher!'
        : 'Report Card PNG saved to device!'
    );
  };

  if (phase === 'setup') {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
            Daily Practice Test &amp; Teacher Report Picture
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">
            Complete a daily test and save a clean PNG Report Card image for your teacher to check—works 100% offline on Android &amp; Desktop.
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 space-y-5">
          <div>
            <label htmlFor="daily-student-name" className="block text-xs font-semibold text-[#4E5673] mb-1.5">
              Student Name (shown on Teacher Check Picture)
            </label>
            <input
              id="daily-student-name"
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              placeholder="Enter student name or roll number..."
              className="w-full max-w-sm min-h-[44px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 text-sm font-medium text-[#14182B] focus:outline-none focus:border-[#4338CA]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E5673] mb-2">
              1. Select Test Focus
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FOCUS_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFocus(opt)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    focus === opt
                      ? 'bg-[#4338CA] text-white border-[#4338CA]'
                      : 'bg-[#F8F9FC] text-[#14182B] border-[#DFE4F0] hover:border-[#4338CA]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E5673] mb-2">
              2. Number of Questions
            </label>
            <div className="flex flex-wrap gap-2">
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuestionCount(n)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold tabular-nums cursor-pointer ${
                    questionCount === n
                      ? 'bg-[#4338CA] text-white border-[#4338CA]'
                      : 'bg-[#F8F9FC] text-[#14182B] border-[#DFE4F0]'
                  }`}
                >
                  {n} Questions
                </button>
              ))}
            </div>
            {(focus === '70/30 Translation' || focus === 'Different Translations Mix') && (
              <p className="mt-2 text-xs text-[#4E5673]">{distInfo.roundingNote}</p>
            )}
          </div>

          <button
            type="button"
            onClick={startTest}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#4338CA] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3730A3] active:scale-[0.98] cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>Start Daily Test</span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const correctCount = results.filter((r) => r.status === 'correct').length;
    const partialCount = results.filter(
      (r) => r.status === 'partial' || r.status === 'review'
    ).length;
    const incorrectCount = results.filter((r) => r.status === 'incorrect').length;
    const totalPts = results.reduce((s, r) => s + r.points, 0);
    const topicsToRevise = Array.from(
      new Set(results.filter((r) => r.status !== 'correct').map((r) => r.topic))
    );

    return (
      <div className="space-y-6 max-w-4xl">
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <CalendarCheck className="h-7 w-7 text-[#059669]" />
              <div>
                <h1 className="font-display text-2xl font-bold text-[#14182B]">
                  Daily Test Summary
                </h1>
                <p className="text-xs text-[#4E5673]">
                  Student: {studentName} · Focus: {focus} · {items.length} questions completed
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSavePng}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Save Picture for Teacher (PNG)</span>
              </button>
              <button
                type="button"
                onClick={handleSharePng}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                <span>Share to Teacher</span>
              </button>
            </div>
          </div>

          {saveMessage && (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2.5 text-xs font-semibold text-[#065F46]">
              {saveMessage}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
              <div className="text-xs text-[#4E5673]">Total Score</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#4338CA] tabular-nums">
                {totalPts} pts
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
              <div className="text-xs text-[#4E5673]">Correct</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#059669] tabular-nums">
                {correctCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
              <div className="text-xs text-[#4E5673]">Partial Credit</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#F59E0B] tabular-nums">
                {partialCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
              <div className="text-xs text-[#4E5673]">Incorrect</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#F43F5E] tabular-nums">
                {incorrectCount}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#14182B]">
              Topics to Revise &amp; Suggested Next Lesson
            </div>
            {topicsToRevise.length > 0 ? (
              <p className="text-sm text-[#4E5673]">
                Suggested revision: <strong>{topicsToRevise.join(', ')}</strong>.
              </p>
            ) : (
              <p className="text-sm text-[#059669] font-medium">
                Great job! No weak topics detected in this session.
              </p>
            )}
          </div>

          {/* Teacher Check Picture Preview */}
          {reportPreviewUrl && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4E5673]">
                <ImageIcon className="h-4 w-4 text-[#4338CA]" />
                <span>Teacher Check Picture Preview (Ready to Save or Share)</span>
              </div>
              <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 overflow-hidden">
                <img
                  src={reportPreviewUrl}
                  alt="Daily Test Report Card Preview for Teacher Checking"
                  className="w-full max-w-md mx-auto rounded-lg border border-[#DFE4F0] shadow-xs"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('lessons')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>Open Suggested Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFE4F0] px-4 py-2.5 text-sm font-semibold text-[#14182B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Configure Another Test</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const current = items[idx];
  return (
    <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-7 max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5673]">
        <span className="font-semibold text-[#4338CA]">
          {focus} · {current.topic}
        </span>
        <div className="flex items-center gap-3 font-mono font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#059669]">
            <Trophy className="h-3.5 w-3.5 text-[#F59E0B]" />
            {results.reduce((s, r) => s + r.points, 0)} pts
            {bestDailyTestScore > 0 ? ` (Best ${bestDailyTestScore})` : ''}
          </span>
          <span>
            Question {idx + 1} / {items.length}
          </span>
        </div>
      </div>

      <div className="h-2 w-full rounded-full bg-[#EEF1F8] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#4338CA] transition-all"
          style={{
            width: `${((idx + (itemOutcome ? 1 : 0)) / items.length) * 100}%`,
          }}
        />
      </div>

      <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4E5673]">
            {current.translationItem?.direction === 'sd-to-en'
              ? 'Sindhi → English (سنڌي کان انگريزي)'
              : current.translationItem?.direction === 'en-to-sd'
                ? 'English → Sindhi (انگريزي کان سنڌي)'
                : 'Grammar Question'}
          </span>
          <div className="flex items-center gap-2">
            {current.translationItem?.direction !== 'sd-to-en' && (
              <button
                type="button"
                onClick={() => speakWordOffline(current.prompt)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPromptMeanings((v) => !v)}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                showPromptMeanings || Boolean(itemOutcome)
                  ? 'border-[#4338CA] bg-[#EEF1F8] text-[#4338CA]'
                  : 'border-[#DFE4F0] bg-white text-[#4E5673] hover:text-[#14182B]'
              }`}
            >
              {showPromptMeanings || Boolean(itemOutcome) ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide Word Meanings</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Show Word Meanings</span>
                </>
              )}
            </button>
          </div>
        </div>
        <TappableSentence
          text={current.prompt}
          lang={current.translationItem?.direction === 'sd-to-en' ? 'sd' : 'en'}
          onTapWord={onTapWord}
          activeToken={activeToken}
          showMeanings={showPromptMeanings || Boolean(itemOutcome)}
          hideMeanings={!showPromptMeanings && !itemOutcome}
          className="text-lg md:text-xl font-semibold text-[#14182B]"
        />
        {current.promptSd && (
          <div dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">
            {current.promptSd}
          </div>
        )}
      </div>

      {current.kind === 'translation' && current.translationItem ? (
        <input
          type="text"
          dir={current.translationItem.direction === 'sd-to-en' ? 'ltr' : 'rtl'}
          value={answerText}
          disabled={Boolean(itemOutcome)}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder={
            current.translationItem.direction === 'sd-to-en'
              ? 'Write English translation...'
              : 'سنڌي ترجمو لکو...'
          }
          className="w-full min-h-[48px] rounded-xl border border-[#DFE4F0] px-4 py-2.5 text-base focus:outline-none focus:border-[#4338CA]"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {current.options?.map((opt, oIdx) => (
            <button
              key={oIdx}
              type="button"
              disabled={Boolean(itemOutcome)}
              onClick={() => setPickedOption(oIdx)}
              className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                pickedOption === oIdx
                  ? 'border-[#4338CA] bg-[#4338CA] text-white'
                  : 'border-[#DFE4F0] bg-white hover:border-[#4338CA]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {!itemOutcome ? (
        <button
          type="button"
          onClick={submitCurrent}
          className="min-h-[48px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          Submit Answer
        </button>
      ) : (
        <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-sm text-[#14182B] flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#059669]" />
              {itemOutcome.feedbackEn} (+{itemOutcome.points} pts)
            </span>
            <button
              type="button"
              onClick={nextStep}
              className="min-h-[44px] rounded-xl bg-[#14182B] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {idx + 1 < items.length ? 'Next Question' : 'Finish & Preview Teacher Card'}
            </button>
          </div>
          <p className="text-xs font-semibold text-[#059669]">
            Model answer: {itemOutcome.correctAnswer}
          </p>
          <p className="text-xs text-[#14182B]">{current.explanationEn}</p>
          <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
            {current.explanationSd}
          </p>
        </div>
      )}
    </div>
  );
};
