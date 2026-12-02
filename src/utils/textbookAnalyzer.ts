import { VERB_DATABASE } from '../data/verbDatabase';
import { getEnglishPronunciationGuide } from './offlinePronunciation';
import {
  CustomDictEntry,
  lookupOfflineMeaningSmart,
  translateSentenceToSindhiOffline,
} from './offlineSentenceTranslator';
import { cleanToken } from './wordHelperLookup';

export interface AnalyzedWordToken {
  original: string;
  cleaned: string;
  sindhiMeaning: string;
  pos: string;
  phonetic: string;
  sindhiPronunciation: string;
  pronunciationTip?: string;
  found: boolean;
  isTricky: boolean;
}

export interface AnalyzedSentence {
  index: number;
  text: string;
  pauseMarkedText: string;
  completeSindhiTranslation: string;
  grammarLabel: string;
  whyReadEn: string;
  whyReadSd: string;
  howToReadEn: string;
  howToReadSd: string;
  words: AnalyzedWordToken[];
}

export interface LessonMemoryChunk {
  id: string;
  label: string;
  anchorKeywords: string[];
  summaryText: string;
  sindhiClue: string;
}

export interface LessonMistakeAlert {
  word: string;
  category: string;
  warningEn: string;
  warningSd: string;
}

export interface LessonRecallQuestion {
  id: string;
  sentenceWithBlank: string;
  answer: string;
  options: string[];
  sindhiHint: string;
  posHint: string;
}

export interface AnalyzedTextbookLesson {
  sentenceCount: number;
  wordCount: number;
  knownCoveragePct: number;
  fullSindhiTranslation: string;
  sentences: AnalyzedSentence[];
  memoryChunks: LessonMemoryChunk[];
  mistakeAlerts: LessonMistakeAlert[];
  memoryStepsEn: string[];
  memoryStepsSd: string[];
  recallQuestions: LessonRecallQuestion[];
}

export interface SampleTextbookPassage {
  id: string;
  title: string;
  level: string;
  text: string;
}

export const SAMPLE_TEXTBOOK_LESSONS: SampleTextbookPassage[] = [
  {
    id: 'sample-woodcutter',
    title: 'The Honest Woodcutter',
    level: 'Story · Past Simple',
    text: 'Once upon a time, a poor woodcutter lived near a forest. He worked hard every day to feed his family. One day, his iron axe fell into the deep river. The woodcutter cried because he had no money to buy a new axe. Suddenly, a kind angel appeared and dived into the water. He brought a golden axe, but the woodcutter said that it was not his axe. The angel smiled and rewarded him for his honesty.',
  },
  {
    id: 'sample-plants',
    title: 'How Plants Grow',
    level: 'Science · Present Simple',
    text: 'Plants are very important for life on earth. They grow from small seeds in the soil. Every plant needs water, clean air, and bright sunlight to make its food. Green leaves absorb energy from the sun during the day. Without plants, people and animals could not breathe fresh air. Therefore, we should plant more trees and protect nature together.',
  },
  {
    id: 'sample-habits',
    title: 'Good Habits for Students',
    level: 'Essay · Modals & Advice',
    text: 'Good habits help every student succeed in school and life. You should wake up early in the morning and listen carefully to your teacher. Students must revise their lessons daily so they do not forget important knowledge. When you make a mistake, you can learn from it and write the right answer. Always speak the truth and respect your parents and friends.',
  },
];

const TRICKY_CONFUSABLE_MAP: Record<
  string,
  { category: string; warningEn: string; warningSd: string }
> = {
  their: {
    category: 'Spelling Confusion (their / there)',
    warningEn: '"their" shows belonging (their books). Do not confuse it with "there" (place).',
    warningSd: '"their" جو مطلب آهي "انهن جو". ان کي "there" (اتي) سان نه ملايو.',
  },
  there: {
    category: 'Spelling Confusion (there / their)',
    warningEn: '"there" points to a place or introduces a sentence (There is...).',
    warningSd: '"there" جڳهه ڏيکاري ٿو يا جملو شروع ڪري ٿو؛ ملكيت لاءِ "their" لکو.',
  },
  its: {
    category: 'Apostrophe Trap (its / it’s)',
    warningEn: '"its" (no apostrophe) means belonging to it. "it’s" means "it is".',
    warningSd: '"its" (بغير اپاسٽرافي) ملكيت لاءِ آهي، جڏهن ته "it’s" جو مطلب "it is" آهي.',
  },
  know: {
    category: 'Silent Letter',
    warningEn: 'Starts with silent "k" (/noh/). Do not pronounce "k" or miss it when writing.',
    warningSd: 'شروع ۾ "k" خاموش آهي، پر لکڻ وقت "k" ضرور لکو.',
  },
  knowledge: {
    category: 'Silent Letter & Spelling',
    warningEn: 'Remember "know" + "ledge" — silent "k" at start and silent "d" before "g".',
    warningSd: 'لکڻ وقت شروع ۾ "k" ۽ آخر ۾ "dg" ياد رکو.',
  },
  honest: {
    category: 'Silent Letter ("h")',
    warningEn: 'The "h" is silent (/ON-ist/), so use "an honest man", not "a honest".',
    warningSd: 'هتي "h" خاموش آهي، تنهنڪري "a" بدران "an honest" استعمال ٿيندو.',
  },
  honesty: {
    category: 'Silent Letter ("h")',
    warningEn: 'Silent "h" at the start; pronounced /ON-i-stee/.',
    warningSd: 'شروعاتي "h" خاموش پڙهجي ٿو، پر لکڻ ۾ لازمي آهي.',
  },
  write: {
    category: 'Silent Letter ("w")',
    warningEn: 'Silent "w" (/ryt/). Past tense is "wrote" (not "writed"), V3 is "written".',
    warningSd: 'شروع ۾ "w" خاموش آهي. ماضي "wrote" آهي، "writed" غلط آهي.',
  },
  should: {
    category: 'Silent "l" + Modal Rule',
    warningEn: 'Pronounced /shud/ with silent "l". Always follow "should" with V1 base verb.',
    warningSd: 'ان ۾ "l" خاموش آهي، ۽ "should" کان پوءِ هميشه فعل جي پهرين شڪل (V1) لڳندي آهي.',
  },
  could: {
    category: 'Silent "l" + Modal Rule',
    warningEn: 'Pronounced /kud/ with silent "l". Always follow "could" with V1 base verb.',
    warningSd: '"l" خاموش آهي؛ "could" کان پوءِ هميشه V1 فعل لڳايو.',
  },
  would: {
    category: 'Silent "l" + Modal Rule',
    warningEn: 'Pronounced /wud/ with silent "l". Always follow "would" with V1 base verb.',
    warningSd: '"l" خاموش آهي؛ "would" کان پوءِ هميشه V1 فعل استعمال ڪريو.',
  },
  because: {
    category: 'Spelling & Pause Rule',
    warningEn: 'Remember B-E-C-A-U-S-E. Pause slightly before reading the reason clause.',
    warningSd: 'هجي (B-E-C-A-U-S-E) صحيح ياد رکو ۽ سبب پڙهڻ کان اڳ هلڪو بيهو.',
  },
  listen: {
    category: 'Silent Letter ("t")',
    warningEn: 'The "t" is silent (/LIS-un/). Usually followed by "to" (listen to your teacher).',
    warningSd: 'هتي "t" خاموش آهي، ۽ اڪثر ان کان پوءِ "to" لڳندو آهي.',
  },
  through: {
    category: 'Silent "gh"',
    warningEn: 'Pronounced /throo/. Do not confuse with "thought".',
    warningSd: 'ان ۾ "gh" خاموش آهي ۽ "ٿرو" پڙهجي ٿو.',
  },
  bright: {
    category: 'Silent "gh"',
    warningEn: 'Pronounced /bryt/ — "gh" is silent.',
    warningSd: '"gh" خاموش آهي ۽ آواز "برائيٽ" نڪري ٿو.',
  },
};

const STOPWORDS_FOR_QUIZ = new Set([
  'the', 'a', 'an', 'is', 'am', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of',
  'and', 'or', 'but', 'it', 'its', 'he', 'she', 'they', 'we', 'you', 'i', 'my',
  'his', 'her', 'their', 'our', 'for', 'with', 'from', 'by', 'this', 'that', 'as',
]);

function splitIntoSentences(raw: string): string[] {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const matches = normalized.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  return (matches || [normalized]).map((s) => s.trim()).filter(Boolean);
}

function addReadingPauses(sentence: string): string {
  return sentence
    .replace(/,\s+/g, ', / ')
    .replace(/\s+(because|although|however|therefore|when|while|but|and|so)\s+/gi, ' / $1 ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function lookupWordOffline(
  rawToken: string,
  customDict?: Record<string, CustomDictEntry>
): AnalyzedWordToken {
  const cleaned = cleanToken(rawToken);
  const lower = cleaned.toLowerCase();
  const pron = getEnglishPronunciationGuide(cleaned);
  const isIrregular = VERB_DATABASE.some(
    (v) => v.type === 'irregular' && (v.v1 === lower || v.v2 === lower || v.v3 === lower)
  );
  const isTricky = Boolean(TRICKY_CONFUSABLE_MAP[lower] || pron.tip || isIrregular);

  if (!cleaned) {
    return {
      original: rawToken,
      cleaned: rawToken,
      sindhiMeaning: rawToken,
      pos: 'Punctuation',
      phonetic: '',
      sindhiPronunciation: '',
      found: true,
      isTricky: false,
    };
  }

  const smart = lookupOfflineMeaningSmart(rawToken, customDict);

  return {
    original: rawToken,
    cleaned,
    sindhiMeaning: smart.sindhiMeaning,
    pos: smart.pos,
    phonetic: pron.phonetic,
    sindhiPronunciation: pron.sindhiPronunciation,
    pronunciationTip: pron.tip,
    found: smart.found,
    isTricky,
  };
}

function detectSentenceReadingGuide(sentence: string, words: AnalyzedWordToken[]) {
  const lower = sentence.toLowerCase();
  const hasQuestionMark = sentence.trim().endsWith('?');
  const hasV2Irregular = words.some((w) => w.pos.includes('V2 Past'));

  if (hasQuestionMark) {
    return {
      grammarLabel: 'Question Structure',
      whyReadEn:
        'This sentence asks a question by placing a helping verb or WH-word before the subject.',
      whyReadSd:
        'هي سواليه جملو آهي، تنهنڪري مددگار فعل (is/do/did/can) يا سواليه لفظ فاعل کان اڳ رکيو ويو آهي.',
      howToReadEn:
        'Raise your voice slightly at the end of the sentence. Stress the question word (who/what/why/how) or helping verb at the start.',
      howToReadSd:
        'جملي جي آخر ۾ آواز کي ٿورو مٿي کڻي پڙهو، ۽ شروعاتي سواليه لفظ تي زور ڏيو.',
    };
  }

  if (/\b(should|must|can|could|may|might)\b/i.test(lower)) {
    return {
      grammarLabel: 'Modal Advice / Ability',
      whyReadEn:
        'Uses a modal verb (should, must, can, could) followed strictly by V1 base verb to express advice, duty, or ability.',
      whyReadSd:
        'هتي موڊل فعل (should/must/can/could) سان گڏ فعل جي پهرين شڪل (V1) لڳل آهي جيڪا صلاح، فرض يا سگهه ڏيکاري ٿي.',
      howToReadEn:
        'Stress the modal verb ("should" / "must") and the action verb right after it so the advice sounds clear.',
      howToReadSd:
        'پڙهڻ وقت موڊل لفظ (should/must) ۽ ان جي پٺيان ايندڙ مکيه فعل تي صاف زور ڏيو.',
    };
  }

  if (/\b(am|is|are)\s+\w+ing\b/i.test(lower)) {
    return {
      grammarLabel: 'Present Continuous',
      whyReadEn:
        'Uses am/is/are + -ing to show an action happening right now or around the present time.',
      whyReadSd:
        'هتي am/is/are + ing حال جاري زمان لاءِ استعمال ٿيو آهي ته جيئن جاري عمل ڏيکاري سگهجي.',
      howToReadEn:
        'Link the helping verb smoothly to the -ing verb (e.g., "is growing") and pause at "/" marks.',
      howToReadSd:
        'مددگار فعل کي -ing واري لفظ سان گڏ روانيءَ سان پڙهو ۽ "/" نشان تي ٿورو بيهو.',
    };
  }

  if (/\b(was|were)\s+\w+ing\b/i.test(lower)) {
    return {
      grammarLabel: 'Past Continuous',
      whyReadEn:
        'Uses was/were + -ing to describe an ongoing background scene in the past.',
      whyReadSd:
        'ماضي جاري زمان (was/were + ing) ماضيءَ ۾ هلندڙ منظر يا عمل کي بيان ڪرڻ لاءِ استعمال ٿيو آهي.',
      howToReadEn:
        'Read at a calm storytelling pace, emphasizing the -ing action word to paint the past scene.',
      howToReadSd:
        'ڪهاڻي ٻڌائڻ واري پرسڪون لهجي ۾ پڙهو ۽ -ing واري عمل تي زور ڏيو.',
    };
  }

  if (/\b(was|were|is|are)\s+\w+(ed|en)\b/i.test(lower) && /\bby\b/i.test(lower)) {
    return {
      grammarLabel: 'Passive Voice',
      whyReadEn:
        'Uses Passive Voice (be + V3) because the receiver of the action is more important than who did it.',
      whyReadSd:
        'هتي Passive Voice استعمال ٿيو آهي، جتي ڪم ڪندڙ بدران مفعول (جنهن تي ڪم ٿيو) کي اهميت ڏني وئي آهي.',
      howToReadEn:
        'Notice the V3 past participle form after "is/was/are/were" and pause gently before "by".',
      howToReadSd:
        'پڙهڻ وقت "by" کان اڳ هلڪو دم وٺو ۽ ٽين شڪل (V3) جي معنيٰ تي ڌيان ڏيو.',
    };
  }

  if (/\b(once|yesterday|ago|lived|worked|fell|cried|appeared|brought|said|smiled|rewarded)\b/i.test(lower) || hasV2Irregular) {
    return {
      grammarLabel: 'Past Simple Narrative',
      whyReadEn:
        'Uses Past Simple (V2) because textbook stories describe completed events that happened in the past.',
      whyReadSd:
        'سبق يا ڪهاڻي گذريل وقت بابت آهي، تنهنڪري فعل جي ٻي شڪل (Past Simple V2) استعمال ٿي آهي.',
      howToReadEn:
        'Pronounce the -ed or irregular V2 verb clearly without adding extra syllables, and pause at every "/".',
      howToReadSd:
        'ماضيءَ جي فعل (V2) جو تلفظ صاف ڪريو ۽ هر "/" نشان وٽ ٿورو بيهي اڳتي پڙهو.',
    };
  }

  if (/\b(if|when|because|although|therefore)\b/i.test(lower)) {
    return {
      grammarLabel: 'Complex / Cause-Effect Sentence',
      whyReadEn:
        'Connects two ideas (cause and result, or time and action) using a joining word so the thought flows logically.',
      whyReadSd:
        'هي جملو ٻن خيالن (سبب ۽ نتيجو، يا وقت ۽ عمل) کي ڳنڍيندڙ لفظ ذريعي ملائي ٿو.',
      howToReadEn:
        'Read the first part up to "/", pause for half a second, then read the second part clearly.',
      howToReadSd:
        'پهريون حصو "/" تائين پڙهي اڌ سيڪنڊ بيهو، پوءِ ٻيو حصو واضح پڙهو.',
    };
  }

  return {
    grammarLabel: 'Present Simple Facts & Habits',
    whyReadEn:
      'Uses Present Simple (V1 / V5 -s) to state general facts, universal truths, or daily habits.',
    whyReadSd:
      'عام حقيقتن، روزاني عادتن يا سائنسي معلومات لاءِ Present Simple (V1/V5) استعمال ٿيندو آهي.',
    howToReadEn:
      'Read left-to-right in English (Subject → Verb → Object). In Sindhi, map Subject → Object → Verb at the end.',
    howToReadSd:
      'انگريزيءَ ۾ کاٻي کان ساڄي (فاعل → فعل → مفعول) پڙهو، جڏهن ته سنڌيءَ ۾ فعل جملي جي آخر ۾ سمجهو.',
  };
}

export function analyzeTextbookLesson(
  rawText: string,
  customDict?: Record<string, CustomDictEntry>
): AnalyzedTextbookLesson {
  const sentencesRaw = splitIntoSentences(rawText);
  const sentences: AnalyzedSentence[] = sentencesRaw.map((sentenceText, idx) => {
    const rawTokens = sentenceText.split(/\s+/).filter(Boolean);
    const words = rawTokens.map((tok) => lookupWordOffline(tok, customDict));
    const guide = detectSentenceReadingGuide(sentenceText, words);
    const completeSindhiTranslation = translateSentenceToSindhiOffline(sentenceText, customDict);

    return {
      index: idx,
      text: sentenceText,
      pauseMarkedText: addReadingPauses(sentenceText),
      completeSindhiTranslation,
      ...guide,
      words,
    };
  });

  const fullSindhiTranslation = sentences
    .map((s) => s.completeSindhiTranslation)
    .filter(Boolean)
    .join(' ');

  const allContentWords = sentences.flatMap((s) =>
    s.words.filter((w) => w.pos !== 'Punctuation')
  );
  const knownCount = allContentWords.filter((w) => w.found).length;
  const knownCoveragePct =
    allContentWords.length > 0 ? Math.round((knownCount / allContentWords.length) * 100) : 0;

  // Build 2-4 easy Memory Chunks
  const memoryChunks: LessonMemoryChunk[] = [];
  const chunkSize = Math.max(1, Math.ceil(sentences.length / Math.min(3, Math.max(1, sentences.length))));
  for (let i = 0; i < sentences.length; i += chunkSize) {
    const group = sentences.slice(i, i + chunkSize);
    const chunkIndex = memoryChunks.length + 1;
    const anchorKeywords = Array.from(
      new Set(
        group
          .flatMap((s) => s.words)
          .filter(
            (w) =>
              w.cleaned.length >= 4 &&
              !STOPWORDS_FOR_QUIZ.has(w.cleaned.toLowerCase()) &&
              w.pos !== 'Punctuation'
          )
          .map((w) => `${w.cleaned} (${w.sindhiMeaning.split('/')[0].trim()})`)
      )
    ).slice(0, 4);

    memoryChunks.push({
      id: `chunk-${chunkIndex}`,
      label:
        chunkIndex === 1
          ? 'Part 1 · Opening Idea'
          : i + chunkSize >= sentences.length
          ? `Part ${chunkIndex} · Final Takeaway`
          : `Part ${chunkIndex} · Key Details`,
      anchorKeywords,
      summaryText: group.map((g) => g.text).join(' '),
      sindhiClue:
        anchorKeywords.length > 0
          ? `اهم لفظ ياد رکو: ${anchorKeywords.join(' · ')}`
          : 'مکيه فاعل ۽ فعل تي ڌيان ڏيو.',
    });
  }

  // Detect Mistake Alerts from the actual pasted text
  const seenAlertKeys = new Set<string>();
  const mistakeAlerts: LessonMistakeAlert[] = [];

  for (const w of allContentWords) {
    const lower = w.cleaned.toLowerCase();
    if (seenAlertKeys.has(lower)) continue;

    if (TRICKY_CONFUSABLE_MAP[lower]) {
      seenAlertKeys.add(lower);
      mistakeAlerts.push({
        word: w.cleaned,
        ...TRICKY_CONFUSABLE_MAP[lower],
      });
      continue;
    }

    const irregularVerb = VERB_DATABASE.find(
      (v) =>
        v.type === 'irregular' &&
        (v.v1 === lower || v.v2 === lower || v.v3 === lower)
    );
    if (irregularVerb && mistakeAlerts.length < 8) {
      seenAlertKeys.add(lower);
      mistakeAlerts.push({
        word: w.cleaned,
        category: 'Irregular Verb Trap',
        warningEn: `Irregular forms: ${irregularVerb.v1} → ${irregularVerb.v2} → ${irregularVerb.v3}. Never add "-ed" (${irregularVerb.v1}ed is wrong).`,
        warningSd: `هي غير قاعدي فعل آهي: ${irregularVerb.v1} → ${irregularVerb.v2} → ${irregularVerb.v3}. ان سان "-ed" نه لڳايو.`,
      });
    }
  }

  // Build interactive Recall Quiz directly from student's pasted sentences
  const candidateDistractors = Array.from(
    new Set(
      allContentWords
        .map((w) => w.cleaned)
        .filter((w) => w.length >= 4 && !STOPWORDS_FOR_QUIZ.has(w.toLowerCase()))
    )
  );
  const fallbackPool = ['important', 'remember', 'teacher', 'always', 'learned', 'water', 'honesty', 'school'];

  const recallQuestions: LessonRecallQuestion[] = [];
  for (const sent of sentences) {
    if (recallQuestions.length >= 5) break;
    const targetWord = sent.words.find(
      (w) =>
        w.cleaned.length >= 4 &&
        !STOPWORDS_FOR_QUIZ.has(w.cleaned.toLowerCase()) &&
        /^[a-zA-Z]+$/.test(w.cleaned)
    );
    if (!targetWord) continue;

    const blankRegex = new RegExp(`\\b${targetWord.cleaned}\\b`);
    const sentenceWithBlank = sent.text.replace(blankRegex, '______');
    if (sentenceWithBlank === sent.text) continue;

    const distractors = [...candidateDistractors, ...fallbackPool]
      .filter((d) => d.toLowerCase() !== targetWord.cleaned.toLowerCase())
      .slice(0, 12);

    const pickedDistractors: string[] = [];
    for (const d of distractors) {
      if (
        pickedDistractors.length < 3 &&
        !pickedDistractors.some((p) => p.toLowerCase() === d.toLowerCase())
      ) {
        pickedDistractors.push(d);
      }
    }

    const options = [targetWord.cleaned, ...pickedDistractors].sort((a, b) =>
      a.localeCompare(b)
    );

    recallQuestions.push({
      id: `recall-${sent.index}`,
      sentenceWithBlank,
      answer: targetWord.cleaned,
      options,
      sindhiHint: targetWord.found ? targetWord.sindhiMeaning : 'سبق جي لفظ مان چونڊيو',
      posHint: targetWord.pos,
    });
  }

  const memoryStepsEn = [
    '1. Listen first at 0.75x Slow speed and follow each word card.',
    '2. Read only the anchor keywords in each Part instead of memorizing line-by-line.',
    '3. Check the Mistake Radar below so silent letters and irregular verbs never trip you up.',
    '4. Complete the Recall Quiz from memory before closing your notebook.',
  ];
  const memoryStepsSd = [
    '۱. پهرين 0.75x آهستي رفتار سان سبق ٻڌو ۽ هر لفظ جي معنيٰ ڏسو.',
    '۲. پوري جملي کي رٽو لڳائڻ بدران هر حصي جا اهم لفظ (Keywords) ياد رکو.',
    '۳. خاموش اکرن ۽ غير قاعدي فعل (V2/V3) جي غلطين کان بچڻ لاءِ خبرداريون پڙهو.',
    '۴. آخر ۾ خالي جايون ڀري پنهنجي ياداشت جي پڪ ڪريو.',
  ];

  return {
    sentenceCount: sentences.length,
    wordCount: allContentWords.length,
    knownCoveragePct,
    fullSindhiTranslation,
    sentences,
    memoryChunks,
    mistakeAlerts,
    memoryStepsEn,
    memoryStepsSd,
    recallQuestions,
  };
}
