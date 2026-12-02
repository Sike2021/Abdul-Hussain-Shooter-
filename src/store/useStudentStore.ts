import { useCallback, useEffect, useState } from 'react';
import {
  DailyTestRecord,
  LanguageDirection,
  MistakeRecord,
  RankTitle,
  SavedTextbookLesson,
  StudentState,
  UILanguagePreference,
  WordBankEntry,
} from '../types/grammar';

const STORAGE_KEY = 'egm_student_state_v1';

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
  completedLessonIds: [],
  passedModuleIds: [],
  unlockedArenaLevel: 1,
  arenaLevelScores: {},
  sdToEnStats: { attempts: 0, correct: 0 },
  enToSdStats: { attempts: 0, correct: 0 },
  topicStats: {},
  wordBank: DEFAULT_WORD_BANK,
  customDictionary: {},
  mistakes: [],
  dailyHistory: [],
  savedTextbookLessons: [],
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

function loadState(): StudentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      uiLanguage:
        parsed.uiLanguage === 'sd' || parsed.uiLanguage === 'en' || parsed.uiLanguage === 'bilingual'
          ? parsed.uiLanguage
          : 'bilingual',
      customDictionary:
        parsed.customDictionary && typeof parsed.customDictionary === 'object'
          ? parsed.customDictionary
          : {},
      savedTextbookLessons: Array.isArray(parsed.savedTextbookLessons)
        ? parsed.savedTextbookLessons
        : [],
      customization: {
        ...INITIAL_STATE.customization,
        ...(parsed.customization || {}),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useStudentStore() {
  const [state, setState] = useState<StudentState>(() => loadState());
  const [streakBonusNotice, setStreakBonusNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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

  const resetProgress = useCallback(() => {
    setState(INITIAL_STATE);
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
    saveCustomWordMeaning,
    resetProgress,
  };
}
