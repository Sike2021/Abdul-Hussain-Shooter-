export type NavSection =
  | 'dashboard'
  | 'studio'
  | 'lessons'
  | 'textbook'
  | 'word-helper'
  | 'arena'
  | 'games'
  | 'word-bank'
  | 'mistakes'
  | 'daily-test'
  | 'progress'
  | 'about';

export type LanguageDirection = 'sd-to-en' | 'en-to-sd';

export type RankTitle =
  | 'Grammar Beginner'
  | 'Sentence Builder'
  | 'Tense Explorer'
  | 'Grammar Champion'
  | 'English Master';

export interface BilingualText {
  en: string;
  sd: string;
  sdNote?: string;
}

export interface SentenceFormExamples {
  affirmative: BilingualText;
  negative: BilingualText;
  interrogative: BilingualText;
  negativeInterrogative: BilingualText;
  whQuestion: BilingualText;
}

export interface SubjectRuleRow {
  subjectGroup: string;
  helpingVerb: string;
  verbForm: string;
  exampleEn: string;
  exampleSd: string;
}

export interface CommonMistakeItem {
  wrong: string;
  right: string;
  whyEn: string;
  whySd: string;
}

export interface LessonPracticeQuestion {
  id: string;
  questionEn: string;
  questionSd: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationSd: string;
}

export interface LessonUnit {
  id: string;
  title: string;
  titleSd: string;
  whenAndWhyEn: string;
  whenAndWhySd: string;
  formulaEn: string;
  formulaDetails?: {
    affirmative: string;
    negative: string;
    interrogative: string;
    negativeInterrogative: string;
    whQuestion: string;
  };
  subjectRules?: SubjectRuleRow[];
  examples: SentenceFormExamples | BilingualText[];
  extraExamples?: BilingualText[];
  commonMistakes: CommonMistakeItem[];
  notesEn?: string[];
  notesSd?: string[];
  practice: LessonPracticeQuestion[];
}

export interface GrammarModule {
  id: string;
  number: number;
  title: string;
  titleSd: string;
  subtitleEn: string;
  subtitleSd: string;
  requiredToUnlockNext?: boolean;
  units: LessonUnit[];
}

export interface VerbEntry {
  v1: string;
  v2: string;
  v3: string;
  v4: string;
  v5: string;
  type: 'regular' | 'irregular';
  transitivity: 'transitive' | 'intransitive' | 'both';
  meaningSd: string;
  meaningEn: string;
  exampleEn: string;
  exampleSd: string;
}

export interface WordContextLookup {
  key: string;
  word: string;
  sindhiMain: string;
  englishEquivalent?: string;
  sindhiAlternatives: string[];
  dialectOrGenderNote?: string;
  englishExplanation: string;
  partOfSpeech: string;
  contextualRole: string;
  grammarNotes: string;
  examples: BilingualText[];
  verbForms?: { v1: string; v2: string; v3: string; v4: string; v5: string };
  collocations?: string[];
  commonMistakes?: string[];
  isProperNoun?: boolean;
  isPhrase?: boolean;
}

export interface ActiveWordSelection {
  token: string;
  sentence: string;
  sentenceLang: 'en' | 'sd';
  phraseMatch?: string;
  stage: 1 | 2 | 3 | 4;
  entry: WordContextLookup;
  phraseEntry?: WordContextLookup;
}

export interface WordBankEntry {
  id: string;
  word: string;
  sindhiMeaning: string;
  alternativeMeanings: string[];
  partOfSpeech: string;
  verbForms?: { v1: string; v2: string; v3: string; v4: string; v5: string };
  exampleEn: string;
  exampleSd: string;
  isPhrase: boolean;
  learned: boolean;
  addedAt: string;
}

export interface TranslationQuestion {
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  direction: LanguageDirection;
  prompt: string;
  acceptedAnswers: string[];
  suggestedTranslationNote?: string;
  topic: string;
  hintEn: string;
  hintSd: string;
  explanationEn: string;
  explanationSd: string;
  requiredKeywords?: string[];
  requiredGrammarPatterns?: RegExp[];
  points: number;
}

export interface EvaluationResult {
  status: 'correct' | 'partial' | 'review' | 'incorrect';
  scoreRatio: number; // 0 to 1
  pointsEarned: number;
  studentAnswer: string;
  correctedAnswer: string;
  suggestedAlternatives: string[];
  feedbackEn: string;
  feedbackSd: string;
  explanationEn: string;
  explanationSd: string;
  isUncertain?: boolean;
}

export interface MistakeRecord {
  id: string;
  source: 'arena' | 'games' | 'daily-test' | 'lesson';
  topic: string;
  questionPrompt: string;
  studentAnswer: string;
  correctAnswer: string;
  explanationEn: string;
  explanationSd: string;
  dateISO: string;
  sessionLabel: string;
  resolved: boolean;
  retryData?: {
    type: 'mcq' | 'translation';
    options?: string[];
    correctIndex?: number;
    direction?: LanguageDirection;
    acceptedAnswers?: string[];
  };
}

export interface DailyTestRecord {
  id: string;
  dateISO: string;
  topicFocus: string;
  totalQuestions: number;
  sdToEnCount: number;
  enToSdCount: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  reviewCount: number;
  pointsEarned: number;
  topicsToRevise: string[];
}

export interface TopicStat {
  attempts: number;
  correct: number;
}

export interface SavedTextbookLesson {
  id: string;
  title: string;
  text: string;
  savedAt: string;
}

export interface CustomSindhiWordEntry {
  sd: string;
  pos: string;
}

export interface LearnedSentenceRecord {
  id: string;
  en: string;
  sd: string;
  topic: string;
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  source: 'tutor' | 'generated';
  createdAt: string;
}

export interface LearnedQuizRecord {
  id: string;
  topic: string;
  questionEn: string;
  questionSd: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationSd: string;
  source: 'tutor' | 'generated';
  createdAt: string;
}

export interface WordTranslationBreakdown {
  word: string;
  meaning: string;
  pos: string;
  whyInSentenceEn: string;
  whyInSentenceSd: string;
}

export interface SentenceTranslationBreakdown {
  original: string;
  translation: string;
  topic: string;
  level: number;
  howAndWhyEn: string;
  howAndWhySd: string;
  wordBreakdown: WordTranslationBreakdown[];
}

export interface LearnedTranslationRecord {
  id: string;
  sourceText: string;
  sourceLang: 'en' | 'sd';
  fullTranslation: string;
  overallHowAndWhyEn: string;
  overallHowAndWhySd: string;
  sentences: SentenceTranslationBreakdown[];
  createdAt: string;
}

export interface TutorExchangeRecord {
  id: string;
  role: 'user' | 'tutor';
  textEn: string;
  textSd?: string;
  extractedWordsCount?: number;
  extractedSentencesCount?: number;
  extractedQuizCount?: number;
  createdAt: string;
}

export type UILanguagePreference = 'bilingual' | 'sd' | 'en';

export interface LessonResumeState {
  moduleId: string | null;
  unitIdx: number;
  quizAnswers: Record<string, number>;
  quizSubmitted: Record<string, boolean>;
  wordOnlyReader: boolean;
}

export interface ArenaResumeState {
  selectedLevel: number;
  mixedChallengeMode: boolean;
  roundSize: 5 | 10;
  currentIndex: number;
  answerText: string;
  questionIds: string[];
  roundResults: Array<{ questionId: string; res: EvaluationResult }>;
}

export interface DailyTestSavedItem {
  id: string;
  kind: 'translation' | 'mcq';
  topic: string;
  prompt: string;
  promptSd?: string;
  translationQuestionId?: string;
  learnedSentenceId?: string;
  options?: string[];
  correctIndex?: number;
  explanationEn: string;
  explanationSd: string;
}

export interface DailyTestResumeState {
  focus: string;
  questionCount: number;
  phase: 'setup' | 'active' | 'summary';
  idx: number;
  answerText: string;
  pickedOption: number | null;
  items: DailyTestSavedItem[];
  results: Array<{
    topic: string;
    prompt: string;
    studentAnswer: string;
    correctAnswer: string;
    status: 'correct' | 'partial' | 'review' | 'incorrect';
    points: number;
  }>;
}

export interface GamesResumeState {
  activeGame: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  index: number;
  builtIndices: number[];
  textInput: string;
  selectedIdx: number | null;
  sessionScore: number;
  sessionCorrect: number;
  sessionAttempts: number;
}

export interface WordHelperResumeState {
  searchQuery: string;
  selectedCategory: string;
  selectedLevel: number;
  page: number;
  customText: string;
}

export interface TextbookResumeState {
  lessonTitle: string;
  lessonInput: string;
  analyzedText: string;
  studyLens: 'meanings' | 'reading' | 'memory';
}

export interface ResumeState {
  lastSection: NavSection;
  lastActiveAt: string;
  lessonProgress?: LessonResumeState;
  arenaSession?: ArenaResumeState;
  dailyTestSession?: DailyTestResumeState;
  gamesSession?: GamesResumeState;
  wordHelperSession?: WordHelperResumeState;
  textbookSession?: TextbookResumeState;
}

export interface GameScoreStat {
  totalScore: number;
  bestSession: number;
  correct: number;
  attempts: number;
}

export interface ScoredSessionEntry {
  id: string;
  dateISO: string;
  mode: 'lesson' | 'arena' | 'games' | 'daily-test';
  label: string;
  score: number;
  correct: number;
  total: number;
}

export interface StudentScoreBoard {
  todayDate: string;
  todayPoints: number;
  todayCorrect: number;
  todayAttempts: number;
  bestDailyTestScore: number;
  bestArenaScore: number;
  gameHighScores: Record<string, GameScoreStat>;
  recentSessions: ScoredSessionEntry[];
}

export interface StudentState {
  xp: number;
  streak: number;
  bestStreak: number;
  uiLanguage: UILanguagePreference;
  showInlineMeanings: boolean;
  completedLessonIds: string[];
  passedModuleIds: string[];
  unlockedArenaLevel: number;
  arenaLevelScores: Record<number, { attempted: number; passed: number }>;
  sdToEnStats: TopicStat;
  enToSdStats: TopicStat;
  topicStats: Record<string, TopicStat>;
  wordBank: WordBankEntry[];
  customDictionary: Record<string, CustomSindhiWordEntry>;
  learnedSentences: LearnedSentenceRecord[];
  learnedQuizzes: LearnedQuizRecord[];
  learnedTranslations: LearnedTranslationRecord[];
  tutorHistory: TutorExchangeRecord[];
  mistakes: MistakeRecord[];
  dailyHistory: DailyTestRecord[];
  savedTextbookLessons: SavedTextbookLesson[];
  resumeState: ResumeState;
  scoreBoard: StudentScoreBoard;
  // Reserved cleanly for Part 2 Player Editor & Adaptive UI image updates
  customization: {
    playerName: string;
    avatarImageDataUrl: string | null;
    themeAccentOverride: string | null;
  };
}
