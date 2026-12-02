import { MASSIVE_SENTENCE_BANK } from '../data/massiveSentenceBank';
import {
  LearnedQuizRecord,
  LearnedSentenceRecord,
  LearnedTranslationRecord,
  SentenceTranslationBreakdown,
  StudentState,
  TranslationQuestion,
  WordTranslationBreakdown,
} from '../types/grammar';
import {
  lookupOfflineMeaningSmart,
  translateSentenceToSindhiOffline,
} from './offlineSentenceTranslator';
import { detectSentenceLanguage, lookupWordInContext } from './wordHelperLookup';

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

export interface SignifyTranslateResponse {
  detectedLang: string;
  fullTranslation: string;
  overallHowAndWhyEn: string;
  overallHowAndWhySd: string;
  sentences: SentenceTranslationBreakdown[];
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
      learnedSentencesCount: params.student.learnedSentences.length,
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

export async function translateWithSignify(params: {
  text: string;
  direction?: 'auto' | 'en-to-sd' | 'sd-to-en';
}): Promise<SignifyTranslateResponse> {
  return postJson<SignifyTranslateResponse>('/api/tutor/translate', params);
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

function explainGrammarOffline(sentence: string, lang: 'en' | 'sd'): {
  topic: string;
  howAndWhyEn: string;
  howAndWhySd: string;
} {
  const lower = sentence.toLowerCase();
  if (lang === 'sd') {
    return {
      topic: 'Sindhi → English Sentence Structure',
      howAndWhyEn:
        'Sindhi usually places the verb at the end (Subject + Object + Verb), while English places the verb after the subject (Subject + Verb + Object). Each saved word meaning below fits this sentence role.',
      howAndWhySd:
        'سنڌي جملي ۾ فعل عام طور آخر ۾ ايندو آهي، جڏهن ته انگريزيءَ ۾ فاعل کان فوري پوءِ ايندو آهي. هيٺ هر لفظ جي معنيٰ جملي جي ترتيب موجب ڏنل آهي.',
    };
  }

  if (/\b(was|were)\s+\w+ing\b/.test(lower)) {
    return {
      topic: 'Past Continuous Tense',
      howAndWhyEn:
        '"Was/Were + Verb-ing" shows an action happening in the past, so Sindhi translates it with "رهيو هو / رهي هئي / رهيا هئا" at the end.',
      howAndWhySd:
        '"was/were" ۽ "-ing" ماضيءَ ۾ جاري ڪم ڏيکارين ٿا، تنهنڪري سنڌي ترجمو "رهيو هو / رهي هئي" سان پورو ٿئي ٿو.',
    };
  }
  if (/\b(is|am|are)\s+\w+ing\b/.test(lower)) {
    return {
      topic: 'Present Continuous Tense',
      howAndWhyEn:
        '"Is/Am/Are + Verb-ing" means an action happening right now, so Sindhi uses "رهيو آهي / رهي آهي".',
      howAndWhySd:
        '"is/am/are + ing" حال ۾ جاري عمل ٻڌائي ٿو، ان ڪري سنڌيءَ ۾ "رهيو آهي / رهيو آهيان" لڳندو.',
    };
  }
  if (/\b(has|have)\s+(been\s+)?\w+/.test(lower)) {
    return {
      topic: 'Present Perfect Tense',
      howAndWhyEn:
        '"Has/Have" connects a completed or ongoing action to the present, translating with "چڪو آهي / ويو آهي" in Sindhi.',
      howAndWhySd:
        '"has/have" مڪمل يا هلندڙ اثر ڏيکاري ٿو، تنهنڪري معنيٰ "چڪو آهي / ڪيو آهي" طور بيهندي.',
    };
  }
  if (/\b(will|shall)\b/.test(lower)) {
    return {
      topic: 'Future Tense',
      howAndWhyEn:
        '"Will/Shall" signals a future action or plan, so Sindhi adds the future ending ("ندو / ندي / ندا").',
      howAndWhySd:
        '"will/shall" مستقبل جو اشارو آهي، جنهن سبب سنڌي فعل جي پڇاڙيءَ ۾ "ندو / ندي / نداسين" اچي ٿو.',
    };
  }
  if (/\b(should|must|can|could|may|might)\b/.test(lower)) {
    return {
      topic: 'Modal Verbs',
      howAndWhyEn:
        'A modal verb changes the mood (advice = should "گهرجي", ability = can "سگهڻ", necessity = must "ضرور گهرجي") rather than just time.',
      howAndWhySd:
        'موڊل فعل جملي جو انداز (صلاح، طاقت يا ضرورت) بدلائي ٿو، جيئن should لاءِ "گهرجي" ۽ can لاءِ "سگهڻ".',
    };
  }
  return {
    topic: 'Sentence Meaning & Word Order',
    howAndWhyEn:
      'English follows Subject + Verb + Object order while Sindhi puts the verb phrase at the end. Word endings and helping words decide gender and tense in Sindhi.',
    howAndWhySd:
      'انگريزي ترتيب (فاعل + فعل + مفعول) جڏهن سنڌيءَ ۾ اچي ٿي ته فعل آخر ۾ وڃي ٿو، ۽ فاعل موجب مذڪر/مؤنث بيهي ٿو.',
  };
}

export function buildOfflineHowAndWhyTranslation(
  text: string,
  student: StudentState
): {
  fromSavedMemory: boolean;
  record: Omit<LearnedTranslationRecord, 'id' | 'createdAt'>;
} {
  const trimmed = text.trim();
  const normalized = trimmed.toLowerCase();

  // 1. Exact hit in saved online/offline rich translations
  const exactSaved = (student.learnedTranslations || []).find(
    (t) => t.sourceText.trim().toLowerCase() === normalized
  );
  if (exactSaved) {
    return {
      fromSavedMemory: true,
      record: {
        sourceText: exactSaved.sourceText,
        sourceLang: exactSaved.sourceLang,
        fullTranslation: exactSaved.fullTranslation,
        overallHowAndWhyEn: exactSaved.overallHowAndWhyEn,
        overallHowAndWhySd: exactSaved.overallHowAndWhySd,
        sentences: exactSaved.sentences,
      },
    };
  }

  const sourceLang = detectSentenceLanguage(trimmed);
  const rawSentences = trimmed
    .split(/(?<=[.!?؟۔\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceList = rawSentences.length > 0 ? rawSentences : [trimmed];

  const sentenceBreakdowns: SentenceTranslationBreakdown[] = sentenceList.map((sent) => {
    const sentLower = sent.toLowerCase();

    // Check saved online single-sentence translation first, then massive bank
    const savedSentMatch = student.learnedSentences.find(
      (ls) =>
        ls.en.trim().toLowerCase() === sentLower || ls.sd.trim() === sent
    );
    const bankMatch = !savedSentMatch
      ? MASSIVE_SENTENCE_BANK.find(
          (b) => b.en.trim().toLowerCase() === sentLower || b.sd.trim() === sent
        )
      : undefined;

    const tokens = sent.split(/\s+/).filter(Boolean);
    const wordBreakdown: WordTranslationBreakdown[] = tokens.map((tok) => {
      if (sourceLang === 'en') {
        const smart = lookupOfflineMeaningSmart(tok, student.customDictionary);
        const ctx = lookupWordInContext(tok, sent, student.customDictionary);
        return {
          word: tok,
          meaning: smart.found ? smart.sindhiMeaning : ctx.entry.sindhiMain,
          pos: smart.pos || ctx.entry.partOfSpeech,
          whyInSentenceEn: ctx.entry.englishExplanation,
          whyInSentenceSd: `ھي لفظ ھتي "${smart.pos || ctx.entry.partOfSpeech}" طور ڪم آيو آھي: ${smart.found ? smart.sindhiMeaning : ctx.entry.sindhiMain}.`,
        };
      } else {
        const ctx = lookupWordInContext(tok, sent, student.customDictionary);
        return {
          word: tok,
          meaning: ctx.entry.englishEquivalent || ctx.entry.sindhiMain,
          pos: ctx.entry.partOfSpeech,
          whyInSentenceEn: ctx.entry.englishExplanation,
          whyInSentenceSd: `${ctx.entry.contextualRole} — ${ctx.entry.grammarNotes}`,
        };
      }
    });

    let translatedSentence = '';
    if (savedSentMatch) {
      translatedSentence = sourceLang === 'en' ? savedSentMatch.sd : savedSentMatch.en;
    } else if (bankMatch) {
      translatedSentence = sourceLang === 'en' ? bankMatch.sd : bankMatch.en;
    } else if (sourceLang === 'en') {
      translatedSentence = translateSentenceToSindhiOffline(sent, student.customDictionary);
    } else {
      translatedSentence = wordBreakdown.map((w) => w.meaning.split('/')[0].trim()).join(' ');
    }

    const grammarInfo = explainGrammarOffline(sent, sourceLang);
    return {
      original: sent,
      translation: translatedSentence,
      topic: savedSentMatch?.topic || bankMatch?.topic || grammarInfo.topic,
      level: savedSentMatch?.level || bankMatch?.level || 3,
      howAndWhyEn: grammarInfo.howAndWhyEn,
      howAndWhySd: grammarInfo.howAndWhySd,
      wordBreakdown,
    };
  });

  const fullTranslation = sentenceBreakdowns.map((s) => s.translation).join(' ');
  const firstGrammar = sentenceBreakdowns[0];
  return {
    fromSavedMemory: Boolean(
      sentenceList.length === 1 &&
        (student.learnedSentences.some(
          (ls) => ls.en.trim().toLowerCase() === normalized || ls.sd.trim() === trimmed
        ) ||
          MASSIVE_SENTENCE_BANK.some(
            (b) => b.en.trim().toLowerCase() === normalized || b.sd.trim() === trimmed
          ))
    ),
    record: {
      sourceText: trimmed,
      sourceLang,
      fullTranslation,
      overallHowAndWhyEn:
        firstGrammar?.howAndWhyEn ||
        'Translated offline using saved words, custom dictionary, and Sindhi grammar order rules.',
      overallHowAndWhySd:
        firstGrammar?.howAndWhySd ||
        'آف لائين محفوظ ٿيل لفظن، ڊڪشنري ۽ سنڌي گرامر قاعدن موجب ترجمو تيار ڪيو ويو آهي.',
      sentences: sentenceBreakdowns,
    },
  };
}
