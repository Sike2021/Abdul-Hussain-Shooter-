import { useCallback, useEffect, useState } from 'react';
import {
  CustomSindhiWordEntry,
  DailyTestRecord,
  LanguageDirection,
  LearnedQuizRecord,
  LearnedSentenceRecord,
  LearnedTranslationRecord,
  MistakeRecord,
  NavSection,
  RankTitle,
  ResumeState,
  SavedTextbookLesson,
  ScoredSessionEntry,
  StudentScoreBoard,
  StudentState,
  TutorExchangeRecord,
  UILanguagePreference,
  WordBankEntry,
} from '../types/grammar';

const STORAGE_KEY = 'egm_student_state_v1';
const STORAGE_BACKUP_KEY = 'egm_student_state_backup_v1';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialScoreBoard(): StudentScoreBoard {
  return {
    todayDate: todayIsoDate(),
    todayPoints: 0,
    todayCorrect: 0,
    todayAttempts: 0,
    bestDailyTestScore: 0,
    bestArenaScore: 0,
    gameHighScores: {},
    recentSessions: [],
  };
}

function createInitialResumeState(): ResumeState {
  return {
    lastSection: 'dashboard',
    lastActiveAt: new Date().toISOString(),
  };
}

const DEFAULT_WORD_BANK: WordBankEntry[] = [
  {
    id: 'wb-init-1',
    word: 'was riding',
    sindhiMeaning: 'سواري ڪري رهيو هو',
    alternativeMeanings: ['سواري ڪري رهي هئي (feminine)', 'هلائي رهيو هو'],
    partOfSpeech: 'Verb Phrase (Past Continuous)',
    verbForms: { v1: 'ride', v2: 'rode', v3: 'ridden', v4: 'riding', v5: 'rides' },
    exampleEn: 'Ali was riding a bicycle.',
    exampleSd: 'علي سائيڪل هلائي رهيو هو.',
    isPhrase: true,
    learned: false,
    addedAt: '2026-12-01',
  },
  {
    id: 'wb-init-2',
    word: 'should',
    sindhiMeaning: 'گهرجي (صلاح يا فرض)',
    alternativeMeanings: ['مناسب آهي ته'],
    partOfSpeech: 'Modal Verb',
    exampleEn: 'You should complete the work.',
    exampleSd: 'توهان کي ڪم مڪمل ڪرڻ گهرجي.',
    isPhrase: false,
    learned: false,
    addedAt: '2026-12-01',
  },
  {
    id: 'wb-init-3',
    word: 'since',
    sindhiMeaning: 'کان وٺي (مقرر وقت کان)',
    alternativeMeanings: ['جڏهن کان'],
    partOfSpeech: 'Preposition / Conjunction',
    exampleEn: 'She has been studying since morning.',
    exampleSd: 'هوءَ صبح کان پڙهي رهي آهي.',
    isPhrase: false,
    learned: true,
    addedAt: '2026-12-01',
  },
];

const INITIAL_STATE: StudentState = {
  xp: 0,
  streak: 0,
  bestStreak: 0,
  uiLanguage: 'bilingual',
  showInlineMeanings: true,
  completedLessonIds: [],
  passedModuleIds: [],
  unlockedArenaLevel: 1,
  arenaLevelScores: {},
  sdToEnStats: { attempts: 0, correct: 0 },
  enToSdStats: { attempts: 0, correct: 0 },
  topicStats: {},
  wordBank: DEFAULT_WORD_BANK,
  customDictionary: {},
  learnedSentences: [],
  learnedQuizzes: [],
  learnedTranslations: [],
  tutorHistory: [],
  mistakes: [],
  dailyHistory: [],
  savedTextbookLessons: [],
  resumeState: createInitialResumeState(),
  scoreBoard: createInitialScoreBoard(),
  customization: {
    playerName: 'Student Learner',
    avatarImageDataUrl: null,
    themeAccentOverride: null,
  },
};

export const RANK_LEVELS: Array<{ rank: RankTitle; minXp: number; levelNum: number }> = [
  { rank: 'Grammar Beginner', minXp: 0, levelNum: 1 },
  { rank: 'Sentence Builder', minXp: 200, levelNum: 2 },
  { rank: 'Tense Explorer', minXp: 500, levelNum: 3 },
  { rank: 'Grammar Champion', minXp: 1000, levelNum: 4 },
  { rank: 'English Master', minXp: 1800, levelNum: 5 },
];

export function getRankInfo(xp: number) {
  let current = RANK_LEVELS[0];
  let next: (typeof RANK_LEVELS)[number] | null = RANK_LEVELS[1];
  for (let i = 0; i < RANK_LEVELS.length; i++) {
    if (xp >= RANK_LEVELS[i].minXp) {
      current = RANK_LEVELS[i];
      next = RANK_LEVELS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

function hydrateStudentState(parsed: Partial<StudentState>): StudentState {
  const today = todayIsoDate();
  const rawScore = parsed.scoreBoard;
  const isSameDay = rawScore?.todayDate === today;

  return {
    ...INITIAL_STATE,
    ...parsed,
    uiLanguage:
      parsed.uiLanguage === 'sd' || parsed.uiLanguage === 'en' || parsed.uiLanguage === 'bilingual'
        ? parsed.uiLanguage
        : 'bilingual',
    showInlineMeanings:
      typeof parsed.showInlineMeanings === 'boolean' ? parsed.showInlineMeanings : true,
    customDictionary:
      parsed.customDictionary && typeof parsed.customDictionary === 'object'
        ? parsed.customDictionary
        : {},
    learnedSentences: Array.isArray(parsed.learnedSentences) ? parsed.learnedSentences : [],
    learnedQuizzes: Array.isArray(parsed.learnedQuizzes) ? parsed.learnedQuizzes : [],
    learnedTranslations: Array.isArray(parsed.learnedTranslations)
      ? parsed.learnedTranslations
      : [],
    tutorHistory: Array.isArray(parsed.tutorHistory) ? parsed.tutorHistory : [],
    savedTextbookLessons: Array.isArray(parsed.savedTextbookLessons)
      ? parsed.savedTextbookLessons
      : [],
    resumeState:
      parsed.resumeState && typeof parsed.resumeState === 'object'
        ? {
            ...createInitialResumeState(),
            ...parsed.resumeState,
          }
        : createInitialResumeState(),
    scoreBoard:
      rawScore && typeof rawScore === 'object'
        ? {
            todayDate: today,
            todayPoints: isSameDay ? Number(rawScore.todayPoints || 0) : 0,
            todayCorrect: isSameDay ? Number(rawScore.todayCorrect || 0) : 0,
            todayAttempts: isSameDay ? Number(rawScore.todayAttempts || 0) : 0,
            bestDailyTestScore: Number(rawScore.bestDailyTestScore || 0),
            bestArenaScore: Number(rawScore.bestArenaScore || 0),
            gameHighScores:
              rawScore.gameHighScores && typeof rawScore.gameHighScores === 'object'
                ? rawScore.gameHighScores
                : {},
            recentSessions: Array.isArray(rawScore.recentSessions)
              ? rawScore.recentSessions
              : [],
          }
        : createInitialScoreBoard(),
    customization: {
      ...INITIAL_STATE.customization,
      ...(parsed.customization || {}),
    },
  };
}

function loadState(): StudentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_BACKUP_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    return hydrateStudentState(parsed);
  } catch {
    try {
      const backupRaw = localStorage.getItem(STORAGE_BACKUP_KEY);
      if (backupRaw) {
        return hydrateStudentState(JSON.parse(backupRaw) as Partial<StudentState>);
      }
    } catch {
      // ignore backup parse failure
    }
    return INITIAL_STATE;
  }
}

export function useStudentStore() {
  const [state, setState] = useState<StudentState>(() => loadState());
  const [streakBonusNotice, setStreakBonusNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
  }, []);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, serialized);
      localStorage.setItem(STORAGE_BACKUP_KEY, serialized);
    } catch {
      // Ignore quota issues cleanly
    }
  }, [state]);

  const awardActivity = useCallback(
    (params: {
      points: number;
      isCorrect: boolean;
      topic: string;
      direction?: LanguageDirection;
      arenaLevel?: number;
    }) => {
      setState((prev) => {
        const nextStreak = params.isCorrect ? prev.streak + 1 : 0;
        const hitFiveBonus = params.isCorrect && nextStreak > 0 && nextStreak % 5 === 0;
        const bonus = hitFiveBonus ? 20 : 0;
        if (hitFiveBonus) {
          setStreakBonusNotice(`5 correct in a row! +20 bonus points`);
          setTimeout(() => setStreakBonusNotice(null), 4000);
        }

        const prevTopic = prev.topicStats[params.topic] || { attempts: 0, correct: 0 };
        const nextTopic = {
          attempts: prevTopic.attempts + 1,
          correct: prevTopic.correct + (params.isCorrect ? 1 : 0),
        };

        const nextSdToEn =
          params.direction === 'sd-to-en'
            ? {
                attempts: prev.sdToEnStats.attempts + 1,
                correct: prev.sdToEnStats.correct + (params.isCorrect ? 1 : 0),
              }
            : prev.sdToEnStats;

        const nextEnToSd =
          params.direction === 'en-to-sd'
            ? {
                attempts: prev.enToSdStats.attempts + 1,
                correct: prev.enToSdStats.correct + (params.isCorrect ? 1 : 0),
              }
            : prev.enToSdStats;

        let nextUnlockedArena = prev.unlockedArenaLevel;
        const nextArenaScores = { ...prev.arenaLevelScores };
        if (params.arenaLevel) {
          const cur = nextArenaScores[params.arenaLevel] || { attempted: 0, passed: 0 };
          const updated = {
            attempted: cur.attempted + 1,
            passed: cur.passed + (params.isCorrect ? 1 : 0),
          };
          nextArenaScores[params.arenaLevel] = updated;
          // Mastery gate: at least 2 correct at >= 66% accuracy unlocks next level
          if (
            params.arenaLevel === prev.unlockedArenaLevel &&
            updated.passed >= 2 &&
            updated.passed / updated.attempted >= 0.65 &&
            prev.unlockedArenaLevel < 7
          ) {
            nextUnlockedArena = prev.unlockedArenaLevel + 1;
          }
        }

        const today = todayIsoDate();
        const sameDay = prev.scoreBoard.todayDate === today;

        return {
          ...prev,
          xp: prev.xp + params.points + bonus,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          topicStats: { ...prev.topicStats, [params.topic]: nextTopic },
          sdToEnStats: nextSdToEn,
          enToSdStats: nextEnToSd,
          arenaLevelScores: nextArenaScores,
          unlockedArenaLevel: nextUnlockedArena,
          scoreBoard: {
            ...prev.scoreBoard,
            todayDate: today,
            todayPoints: (sameDay ? prev.scoreBoard.todayPoints : 0) + params.points + bonus,
            todayCorrect: (sameDay ? prev.scoreBoard.todayCorrect : 0) + (params.isCorrect ? 1 : 0),
            todayAttempts: (sameDay ? prev.scoreBoard.todayAttempts : 0) + 1,
          },
        };
      });
    },
    []
  );

  const completeLesson = useCallback((lessonId: string, moduleId?: string, passModule?: boolean) => {
    setState((prev) => {
      const completedLessonIds = prev.completedLessonIds.includes(lessonId)
        ? prev.completedLessonIds
        : [...prev.completedLessonIds, lessonId];
      const passedModuleIds =
        passModule && moduleId && !prev.passedModuleIds.includes(moduleId)
          ? [...prev.passedModuleIds, moduleId]
          : prev.passedModuleIds;
      return {
        ...prev,
        completedLessonIds,
        passedModuleIds,
      };
    });
  }, []);

  const addToWordBank = useCallback((entry: Omit<WordBankEntry, 'id' | 'learned' | 'addedAt'>) => {
    setState((prev) => {
      const exists = prev.wordBank.some(
        (w) => w.word.toLowerCase() === entry.word.toLowerCase()
      );
      if (exists) return prev;
      const newEntry: WordBankEntry = {
        ...entry,
        id: `wb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        learned: false,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        wordBank: [newEntry, ...prev.wordBank],
      };
    });
  }, []);

  const toggleWordLearned = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wordBank: prev.wordBank.map((w) => (w.id === id ? { ...w, learned: !w.learned } : w)),
    }));
  }, []);

  const removeWord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wordBank: prev.wordBank.filter((w) => w.id !== id),
    }));
  }, []);

  const recordMistake = useCallback((mistake: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => {
    setState((prev) => {
      const duplicate = prev.mistakes.find(
        (m) =>
          !m.resolved &&
          m.questionPrompt === mistake.questionPrompt &&
          m.studentAnswer === mistake.studentAnswer
      );
      if (duplicate) return prev;
      const entry: MistakeRecord = {
        ...mistake,
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dateISO: new Date().toISOString(),
        resolved: false,
      };
      return {
        ...prev,
        mistakes: [entry, ...prev.mistakes],
      };
    });
  }, []);

  const resolveMistake = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, resolved: true } : m)),
    }));
  }, []);

  const recordDailyTest = useCallback((record: DailyTestRecord) => {
    setState((prev) => ({
      ...prev,
      dailyHistory: [record, ...prev.dailyHistory],
    }));
  }, []);

  const setPlayerName = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      customization: {
        ...prev.customization,
        playerName: name.trim() || 'Student Learner',
      },
    }));
  }, []);

  const saveTextbookLesson = useCallback((title: string, text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const cleanTitle =
      title.trim() ||
      cleanText.split(/\s+/).slice(0, 5).join(' ') + (cleanText.split(/\s+/).length > 5 ? '...' : '');
    setState((prev) => {
      const existing = prev.savedTextbookLessons.find(
        (l) => l.text.trim().toLowerCase() === cleanText.toLowerCase()
      );
      if (existing) return prev;
      const newLesson: SavedTextbookLesson = {
        id: `tb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: cleanTitle,
        text: cleanText,
        savedAt: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        savedTextbookLessons: [newLesson, ...prev.savedTextbookLessons].slice(0, 20),
      };
    });
  }, []);

  const deleteTextbookLesson = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      savedTextbookLessons: prev.savedTextbookLessons.filter((l) => l.id !== id),
    }));
  }, []);

  const setUiLanguage = useCallback((mode: UILanguagePreference) => {
    setState((prev) => ({
      ...prev,
      uiLanguage: mode,
    }));
  }, []);

  const toggleInlineMeanings = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showInlineMeanings: !prev.showInlineMeanings,
    }));
  }, []);

  const saveCustomWordMeaning = useCallback((word: string, sd: string, pos = 'Custom Word') => {
    const cleanKey = word.trim().toLowerCase();
    const cleanSd = sd.trim();
    if (!cleanKey || !cleanSd) return;
    setState((prev) => ({
      ...prev,
      customDictionary: {
        ...prev.customDictionary,
        [cleanKey]: { sd: cleanSd, pos: pos.trim() || 'Custom Word' },
      },
    }));
  }, []);

  const captureOnlineLearnings = useCallback(
    (payload: {
      words?: Array<{
        word: string;
        sd: string;
        pos?: string;
        exampleEn?: string;
        exampleSd?: string;
      }>;
      sentences?: Array<{ en: string; sd: string; topic?: string; level?: number }>;
      quizzes?: Array<{
        topic: string;
        questionEn: string;
        questionSd: string;
        options: string[];
        correctIndex: number;
        explanationEn: string;
        explanationSd: string;
      }>;
      source: 'tutor' | 'generated';
    }) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const nextCustomDict = { ...prev.customDictionary };
        const existingWordBankLower = new Set(prev.wordBank.map((w) => w.word.toLowerCase()));
        const addedWordBank: WordBankEntry[] = [];

        for (const item of payload.words || []) {
          const cleanWord = item.word?.trim();
          const cleanSd = item.sd?.trim();
          if (!cleanWord || !cleanSd) continue;
          const lower = cleanWord.toLowerCase();
          const pos = item.pos?.trim() || 'Online Vocabulary';
          nextCustomDict[lower] = { sd: cleanSd, pos };

          if (!existingWordBankLower.has(lower)) {
            existingWordBankLower.add(lower);
            addedWordBank.push({
              id: `wb-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              word: cleanWord,
              sindhiMeaning: cleanSd,
              alternativeMeanings: [],
              partOfSpeech: pos,
              exampleEn: item.exampleEn?.trim() || `Practice using "${cleanWord}" in a sentence.`,
              exampleSd: item.exampleSd?.trim() || '',
              isPhrase: cleanWord.includes(' '),
              learned: false,
              addedAt: today,
            });
          }
        }

        const existingSentencesLower = new Set(
          prev.learnedSentences.map((s) => s.en.trim().toLowerCase())
        );
        const addedSentences: LearnedSentenceRecord[] = [];
        for (const s of payload.sentences || []) {
          const en = s.en?.trim();
          const sd = s.sd?.trim();
          if (!en || !sd) continue;
          const lower = en.toLowerCase();
          if (existingSentencesLower.has(lower)) continue;
          existingSentencesLower.add(lower);
          const rawLvl = Number(s.level);
          const clampedLvl = (
            Number.isFinite(rawLvl) ? Math.min(7, Math.max(1, Math.round(rawLvl))) : 3
          ) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
          addedSentences.push({
            id: `ls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            en,
            sd,
            topic: s.topic?.trim() || 'Online Practice',
            level: clampedLvl,
            source: payload.source,
            createdAt: today,
          });
        }

        const existingQuizzesLower = new Set(
          prev.learnedQuizzes.map((q) => q.questionEn.trim().toLowerCase())
        );
        const addedQuizzes: LearnedQuizRecord[] = [];
        for (const q of payload.quizzes || []) {
          const qEn = q.questionEn?.trim();
          if (!qEn || !Array.isArray(q.options) || q.options.length < 2) continue;
          const lower = qEn.toLowerCase();
          if (existingQuizzesLower.has(lower)) continue;
          existingQuizzesLower.add(lower);
          const safeIdx =
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex < q.options.length
              ? q.correctIndex
              : 0;
          addedQuizzes.push({
            id: `lq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            topic: q.topic?.trim() || 'Online Grammar',
            questionEn: qEn,
            questionSd: q.questionSd?.trim() || '',
            options: q.options.slice(0, 4).map((o) => String(o)),
            correctIndex: safeIdx,
            explanationEn: q.explanationEn?.trim() || '',
            explanationSd: q.explanationSd?.trim() || '',
            source: payload.source,
            createdAt: today,
          });
        }

        return {
          ...prev,
          customDictionary: nextCustomDict,
          wordBank: [...addedWordBank, ...prev.wordBank].slice(0, 300),
          learnedSentences: [...addedSentences, ...prev.learnedSentences].slice(0, 500),
          learnedQuizzes: [...addedQuizzes, ...prev.learnedQuizzes].slice(0, 150),
        };
      });
    },
    []
  );

  const appendTutorExchange = useCallback(
    (entry: Omit<TutorExchangeRecord, 'id' | 'createdAt'>) => {
      const record: TutorExchangeRecord = {
        ...entry,
        id: `tut-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        tutorHistory: [...prev.tutorHistory, record].slice(-40),
      }));
    },
    []
  );

  const clearTutorHistory = useCallback(() => {
    setState((prev) => ({ ...prev, tutorHistory: [] }));
  }, []);

  const deleteLearnedSentence = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      learnedSentences: prev.learnedSentences.filter((s) => s.id !== id),
    }));
  }, []);

  const deleteLearnedQuiz = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      learnedQuizzes: prev.learnedQuizzes.filter((q) => q.id !== id),
    }));
  }, []);

  const saveLearnedTranslation = useCallback(
    (record: Omit<LearnedTranslationRecord, 'id' | 'createdAt'>) => {
      const today = new Date().toISOString().slice(0, 10);
      const cleanSource = record.sourceText.trim();
      if (!cleanSource || !record.fullTranslation.trim()) return;

      setState((prev) => {
        const nextDict = { ...prev.customDictionary };
        const existingSentencesLower = new Set(
          prev.learnedSentences.map((s) => s.en.trim().toLowerCase())
        );
        const addedSentences: LearnedSentenceRecord[] = [];

        for (const sent of record.sentences || []) {
          const isSrcEnglish = record.sourceLang === 'en';
          const enText = (isSrcEnglish ? sent.original : sent.translation).trim();
          const sdText = (isSrcEnglish ? sent.translation : sent.original).trim();
          if (enText && sdText && !existingSentencesLower.has(enText.toLowerCase())) {
            existingSentencesLower.add(enText.toLowerCase());
            const rawLvl = Number(sent.level);
            const lvl = (
              Number.isFinite(rawLvl) ? Math.min(7, Math.max(1, Math.round(rawLvl))) : 3
            ) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
            addedSentences.push({
              id: `ls-tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              en: enText,
              sd: sdText,
              topic: sent.topic?.trim() || 'Signify Translator',
              level: lvl,
              source: 'tutor',
              createdAt: today,
            });
          }

          for (const wb of sent.wordBreakdown || []) {
            const rawW = wb.word?.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').trim();
            const rawM = wb.meaning?.trim();
            if (!rawW || !rawM) continue;
            if (record.sourceLang === 'en') {
              nextDict[rawW.toLowerCase()] = { sd: rawM, pos: wb.pos || 'Translated Word' };
            } else if (/^[a-zA-Z\s'-]+$/.test(rawM) && !rawM.includes(' ')) {
              nextDict[rawM.toLowerCase()] = { sd: rawW, pos: wb.pos || 'Translated Word' };
            }
          }
        }

        const dedupedTranslations = prev.learnedTranslations.filter(
          (t) => t.sourceText.trim().toLowerCase() !== cleanSource.toLowerCase()
        );
        const newEntry: LearnedTranslationRecord = {
          ...record,
          id: `ltr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: today,
        };

        return {
          ...prev,
          customDictionary: nextDict,
          learnedSentences: [...addedSentences, ...prev.learnedSentences].slice(0, 500),
          learnedTranslations: [newEntry, ...dedupedTranslations].slice(0, 120),
        };
      });
    },
    []
  );

  const deleteLearnedTranslation = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      learnedTranslations: prev.learnedTranslations.filter((t) => t.id !== id),
    }));
  }, []);

  const importOfflineDataPack = useCallback(
    (pack: {
      customDictionary?: Record<string, CustomSindhiWordEntry>;
      learnedSentences?: LearnedSentenceRecord[];
      learnedTranslations?: LearnedTranslationRecord[];
      learnedQuizzes?: LearnedQuizRecord[];
      wordBank?: WordBankEntry[];
    }) => {
      let importedWords = 0;
      let importedSentences = 0;
      let importedTranslations = 0;

      setState((prev) => {
        const nextDict = { ...prev.customDictionary };
        if (pack.customDictionary && typeof pack.customDictionary === 'object') {
          for (const [k, v] of Object.entries(pack.customDictionary)) {
            if (k.trim() && v && typeof v.sd === 'string' && v.sd.trim()) {
              const key = k.trim().toLowerCase();
              if (!nextDict[key]) importedWords++;
              nextDict[key] = { sd: v.sd.trim(), pos: v.pos?.trim() || 'Imported Word' };
            }
          }
        }

        const existingWordBankLower = new Set(prev.wordBank.map((w) => w.word.toLowerCase()));
        const addedWordBank: WordBankEntry[] = [];
        if (Array.isArray(pack.wordBank)) {
          for (const wb of pack.wordBank) {
            if (!wb?.word || !wb?.sindhiMeaning) continue;
            const lower = wb.word.trim().toLowerCase();
            if (!existingWordBankLower.has(lower)) {
              existingWordBankLower.add(lower);
              addedWordBank.push({
                ...wb,
                id: wb.id || `wb-imp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              });
              importedWords++;
            }
          }
        }

        const existingSentencesLower = new Set(
          prev.learnedSentences.map((s) => s.en.trim().toLowerCase())
        );
        const addedSentences: LearnedSentenceRecord[] = [];
        if (Array.isArray(pack.learnedSentences)) {
          for (const s of pack.learnedSentences) {
            if (!s?.en || !s?.sd) continue;
            const lower = s.en.trim().toLowerCase();
            if (!existingSentencesLower.has(lower)) {
              existingSentencesLower.add(lower);
              addedSentences.push({
                ...s,
                id: s.id || `ls-imp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              });
              importedSentences++;
            }
          }
        }

        const existingTransLower = new Set(
          prev.learnedTranslations.map((t) => t.sourceText.trim().toLowerCase())
        );
        const addedTranslations: LearnedTranslationRecord[] = [];
        if (Array.isArray(pack.learnedTranslations)) {
          for (const t of pack.learnedTranslations) {
            if (!t?.sourceText || !t?.fullTranslation) continue;
            const lower = t.sourceText.trim().toLowerCase();
            if (!existingTransLower.has(lower)) {
              existingTransLower.add(lower);
              addedTranslations.push({
                ...t,
                id: t.id || `ltr-imp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              });
              importedTranslations++;
            }
          }
        }

        const existingQuizLower = new Set(
          prev.learnedQuizzes.map((q) => q.questionEn.trim().toLowerCase())
        );
        const addedQuizzes: LearnedQuizRecord[] = [];
        if (Array.isArray(pack.learnedQuizzes)) {
          for (const q of pack.learnedQuizzes) {
            if (!q?.questionEn || !Array.isArray(q.options)) continue;
            const lower = q.questionEn.trim().toLowerCase();
            if (!existingQuizLower.has(lower)) {
              existingQuizLower.add(lower);
              addedQuizzes.push({
                ...q,
                id: q.id || `lq-imp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              });
            }
          }
        }

        return {
          ...prev,
          customDictionary: nextDict,
          wordBank: [...addedWordBank, ...prev.wordBank].slice(0, 300),
          learnedSentences: [...addedSentences, ...prev.learnedSentences].slice(0, 500),
          learnedTranslations: [...addedTranslations, ...prev.learnedTranslations].slice(0, 120),
          learnedQuizzes: [...addedQuizzes, ...prev.learnedQuizzes].slice(0, 150),
        };
      });

      return { importedWords, importedSentences, importedTranslations };
    },
    []
  );

  const setLastSection = useCallback((section: NavSection) => {
    setState((prev) => ({
      ...prev,
      resumeState: {
        ...prev.resumeState,
        lastSection: section,
        lastActiveAt: new Date().toISOString(),
      },
    }));
  }, []);

  const updateResumeState = useCallback((patch: Partial<ResumeState>) => {
    setState((prev) => ({
      ...prev,
      resumeState: {
        ...prev.resumeState,
        ...patch,
        lastActiveAt: new Date().toISOString(),
      },
    }));
  }, []);

  const recordGameAttempt = useCallback(
    (params: { gameId: string; points: number; isCorrect: boolean; sessionScore: number }) => {
      setState((prev) => {
        const current = prev.scoreBoard.gameHighScores[params.gameId] || {
          totalScore: 0,
          bestSession: 0,
          correct: 0,
          attempts: 0,
        };
        return {
          ...prev,
          scoreBoard: {
            ...prev.scoreBoard,
            gameHighScores: {
              ...prev.scoreBoard.gameHighScores,
              [params.gameId]: {
                totalScore: current.totalScore + params.points,
                bestSession: Math.max(current.bestSession, params.sessionScore),
                correct: current.correct + (params.isCorrect ? 1 : 0),
                attempts: current.attempts + 1,
              },
            },
          },
        };
      });
    },
    []
  );

  const recordScoredSession = useCallback(
    (entry: Omit<ScoredSessionEntry, 'id' | 'dateISO'>) => {
      const today = todayIsoDate();
      setState((prev) => {
        const record: ScoredSessionEntry = {
          ...entry,
          id: `ses-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          dateISO: today,
        };
        return {
          ...prev,
          scoreBoard: {
            ...prev.scoreBoard,
            bestDailyTestScore:
              entry.mode === 'daily-test'
                ? Math.max(prev.scoreBoard.bestDailyTestScore, entry.score)
                : prev.scoreBoard.bestDailyTestScore,
            bestArenaScore:
              entry.mode === 'arena'
                ? Math.max(prev.scoreBoard.bestArenaScore, entry.score)
                : prev.scoreBoard.bestArenaScore,
            recentSessions: [record, ...prev.scoreBoard.recentSessions].slice(0, 25),
          },
        };
      });
    },
    []
  );

  const restoreFullStudentBackup = useCallback((parsed: Partial<StudentState>) => {
    const hydrated = hydrateStudentState(parsed);
    setState(hydrated);
  }, []);

  const resetProgress = useCallback(() => {
    setState({
      ...INITIAL_STATE,
      resumeState: createInitialResumeState(),
      scoreBoard: createInitialScoreBoard(),
    });
  }, []);

  return {
    state,
    streakBonusNotice,
    awardActivity,
    completeLesson,
    addToWordBank,
    toggleWordLearned,
    removeWord,
    recordMistake,
    resolveMistake,
    recordDailyTest,
    setPlayerName,
    saveTextbookLesson,
    deleteTextbookLesson,
    setUiLanguage,
    toggleInlineMeanings,
    saveCustomWordMeaning,
    captureOnlineLearnings,
    appendTutorExchange,
    clearTutorHistory,
    deleteLearnedSentence,
    deleteLearnedQuiz,
    saveLearnedTranslation,
    deleteLearnedTranslation,
    importOfflineDataPack,
    setLastSection,
    updateResumeState,
    recordGameAttempt,
    recordScoredSession,
    restoreFullStudentBackup,
    resetProgress,
  };
}
