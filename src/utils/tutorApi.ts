import {
  LearnedQuizRecord,
  LearnedSentenceRecord,
  StudentState,
  TranslationQuestion,
} from '../types/grammar';
import { translateSentenceToSindhiOffline } from './offlineSentenceTranslator';
import { detectSentenceLanguage } from './wordHelperLookup';

export interface TutorExtractedWord {
  word: string;
  sd: string;
  pos: string;
  exampleEn: string;
  exampleSd: string;
}

export interface TutorExtractedSentence {
  en: string;
  sd: string;
  topic: string;
  level: number;
}

export interface TutorExtractedQuiz {
  topic: string;
  questionEn: string;
  questionSd: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationSd: string;
}

export interface TutorChatResponse {
  replyEn: string;
  replySd: string;
  extractedWords: TutorExtractedWord[];
  extractedSentences: TutorExtractedSentence[];
  extractedQuizzes: TutorExtractedQuiz[];
}

export interface TutorGenerateResponse {
  summaryEn: string;
  summarySd: string;
  words: TutorExtractedWord[];
  sentences: TutorExtractedSentence[];
  quizzes: TutorExtractedQuiz[];
}

export interface TutorWordResponse {
  word: string;
  sd: string;
  englishEquivalent: string;
  pos: string;
  englishExplanation: string;
  grammarNotes: string;
  sindhiAlternatives: string[];
  examples: Array<{ en: string; sd: string }>;
}

export async function checkApiHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return { ok: false, aiConfigured: false };
    const data = (await res.json()) as { ok?: boolean; aiConfigured?: boolean };
    return { ok: Boolean(data.ok), aiConfigured: Boolean(data.aiConfigured) };
  } catch {
    return { ok: false, aiConfigured: false };
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof (data as { error?: string }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

export async function sendTutorChat(params: {
  message: string;
  history: Array<{ role: 'user' | 'tutor'; text: string }>;
  student: StudentState;
}): Promise<TutorChatResponse> {
  const weakTopics = Object.entries(params.student.topicStats)
    .filter(([, s]) => s.attempts > 0 && s.correct / s.attempts < 0.7)
    .map(([topic]) => topic)
    .slice(0, 6);

  const savedWords = params.student.wordBank
    .slice(0, 12)
    .map((w) => `${w.word} (${w.sindhiMeaning})`);

  const recentMistakes = params.student.mistakes
    .filter((m) => !m.resolved)
    .slice(0, 4)
    .map((m) => `${m.topic}: "${m.questionPrompt}" -> ${m.correctAnswer}`);

  return postJson<TutorChatResponse>('/api/tutor/chat', {
    message: params.message,
    history: params.history,
    context: {
      weakTopics,
      savedWords,
      recentMistakes,
    },
  });
}

export async function generateFromLearnings(params: {
  mode: 'quiz' | 'sentences' | 'revision';
  topicHint?: string;
  student: StudentState;
}): Promise<TutorGenerateResponse> {
  const weakTopics = Object.entries(params.student.topicStats)
    .filter(([, s]) => s.attempts > 0 && s.correct / s.attempts < 0.75)
    .map(([topic]) => topic)
    .slice(0, 8);

  const savedWords = params.student.wordBank.slice(0, 20).map((w) => ({
    word: w.word,
    sd: w.sindhiMeaning,
    pos: w.partOfSpeech,
  }));

  const mistakes = params.student.mistakes
    .filter((m) => !m.resolved)
    .slice(0, 8)
    .map((m) => ({
      topic: m.topic,
      prompt: m.questionPrompt,
      correctAnswer: m.correctAnswer,
    }));

  const learnedSentences = params.student.learnedSentences.slice(0, 6).map((s) => ({
    en: s.en,
    sd: s.sd,
  }));

  return postJson<TutorGenerateResponse>('/api/tutor/generate', {
    mode: params.mode,
    topicHint: params.topicHint,
    savedWords,
    mistakes,
    weakTopics,
    learnedSentences,
  });
}

export async function lookupWordOnline(params: {
  word: string;
  sentence: string;
  lang: 'en' | 'sd';
}): Promise<TutorWordResponse> {
  return postJson<TutorWordResponse>('/api/tutor/word', params);
}

export function learnedSentenceToTranslationQuestion(
  item: LearnedSentenceRecord,
  index = 0
): TranslationQuestion {
  const direction = index % 3 === 0 ? 'en-to-sd' : 'sd-to-en';
  return {
    id: `learned-${item.id}`,
    level: item.level,
    direction,
    prompt: direction === 'sd-to-en' ? item.sd : item.en,
    acceptedAnswers: direction === 'sd-to-en' ? [item.en] : [item.sd],
    topic: `${item.topic} (Saved Online)`,
    hintEn:
      direction === 'sd-to-en'
        ? `From your saved learning (${item.topic}).`
        : `Translate into natural Sindhi (${item.topic}).`,
    hintSd:
      direction === 'sd-to-en'
        ? `توهان جي محفوظ سکيا مان (${item.topic}).`
        : `سادي سنڌيءَ ۾ ترجمو ڪريو (${item.topic}).`,
    explanationEn: `"${item.en}" = "${item.sd}" (Saved from your online practice).`,
    explanationSd: `صحيح جملو: ${item.sd} — ${item.en}`,
    points: item.level >= 5 ? 15 : 10,
  };
}

export function buildOfflineTutorFallback(
  query: string,
  student: StudentState
): {
  replyEn: string;
  replySd: string;
  matchedSentences: LearnedSentenceRecord[];
  matchedQuizzes: LearnedQuizRecord[];
} {
  const q = query.trim().toLowerCase();
  const lang = detectSentenceLanguage(query);
  const translatedSd =
    lang === 'en' ? translateSentenceToSindhiOffline(query, student.customDictionary) : '';

  const matchedSentences = student.learnedSentences
    .filter(
      (s) =>
        s.en.toLowerCase().includes(q) ||
        s.sd.includes(query.trim()) ||
        s.topic.toLowerCase().includes(q)
    )
    .slice(0, 3);

  const matchedQuizzes = student.learnedQuizzes
    .filter(
      (qz) =>
        qz.questionEn.toLowerCase().includes(q) ||
        qz.topic.toLowerCase().includes(q)
    )
    .slice(0, 2);

  const replyEn =
    lang === 'en' && translatedSd
      ? `Offline mode active: Your sentence translates offline as "${translatedSd}". ${
          matchedSentences.length > 0
            ? `Found ${matchedSentences.length} matching saved sentence(s) from your previous online sessions.`
            : 'Reconnect anytime to ask the AI tutor for deeper examples and automatically save new practice.'
        }`
      : `Offline mode active: Showing results from your ${student.learnedSentences.length} saved online sentences and ${student.learnedQuizzes.length} saved quizzes. Connect to the internet to ask new AI questions.`;

  const replySd =
    lang === 'en' && translatedSd
      ? `آف لائين موڊ چالو آهي: تجويز ڪيل سنڌي ترجمو: "${translatedSd}". انٽرنيٽ اچڻ تي اي آءِ استاد کان وڌيڪ مثال ۽ مشقون ٺاهي سگهو ٿا.`
      : `آف لائين موڊ چالو آهي: توهان جا اڳ محفوظ ڪيل ${student.learnedSentences.length} جملا ۽ ${student.learnedQuizzes.length} سوال دستياب آهن.`;

  return {
    replyEn,
    replySd,
    matchedSentences,
    matchedQuizzes,
  };
}
