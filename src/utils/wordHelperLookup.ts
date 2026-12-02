import {
  OFFLINE_SINDHI_LEXICON,
  SINDHI_REVERSE_LEXICON,
} from '../data/offlineSindhiLexicon';
import { VERB_DATABASE } from '../data/verbDatabase';
import { PHRASE_DICTIONARY, WORD_DICTIONARY } from '../data/wordDictionary';
import { WordContextLookup } from '../types/grammar';
import { CustomDictEntry, lookupOfflineMeaningSmart } from './offlineSentenceTranslator';

const PROPER_NOUNS = new Set(['ali', 'sara', 'ahmed', 'sindh', 'hyderabad', 'karachi', 'sukkur', 'english', 'sindhi']);

export function detectSentenceLanguage(text: string): 'en' | 'sd' {
  return /[\u0600-\u06FF]/.test(text) ? 'sd' : 'en';
}

export function cleanToken(raw: string): string {
  return raw
    .replace(/^[.,!?;:"'“”‘’()[\]؟،۔]+|[.,!?;:"'“”‘’()[\]؟،۔]+$/g, '')
    .trim();
}

export function detectPhraseAtWord(sentence: string, clickedWord: string): WordContextLookup | undefined {
  const lowerSentence = sentence.toLowerCase();
  const lowerWord = cleanToken(clickedWord).toLowerCase();
  for (const [phraseKey, entry] of Object.entries(PHRASE_DICTIONARY)) {
    const parts = phraseKey.split(' ');
    if (parts.includes(lowerWord) && lowerSentence.includes(phraseKey)) {
      return entry;
    }
  }
  return undefined;
}

export function lookupWordInContext(
  rawWord: string,
  sentence: string,
  customDict?: Record<string, CustomDictEntry>
): {
  entry: WordContextLookup;
  phraseEntry?: WordContextLookup;
} {
  const cleaned = cleanToken(rawWord);
  const lower = cleaned.toLowerCase();
  const isSindhi = /[\u0600-\u06FF]/.test(cleaned);
  const phraseEntry = detectPhraseAtWord(sentence, cleaned);

  // 0. Student's custom saved offline meaning takes highest priority
  if (!isSindhi && customDict && customDict[lower]) {
    const custom = customDict[lower];
    return {
      entry: {
        key: lower,
        word: cleaned,
        sindhiMain: custom.sd,
        sindhiAlternatives: [],
        englishExplanation: `Your saved offline meaning for "${cleaned}" (${custom.pos}) in "${sentence}".`,
        partOfSpeech: custom.pos || 'Saved Word',
        contextualRole: 'Custom meaning saved in your offline Sindhi dictionary.',
        grammarNotes: 'Saved locally on your device for instant offline lesson reading.',
        examples: [{ en: sentence, sd: `${cleaned} → ${custom.sd}` }],
      },
      phraseEntry,
    };
  }

  // 1. Exact dictionary hit (English lowercase or Sindhi Arabic script)
  const dictHit = WORD_DICTIONARY[isSindhi ? cleaned : lower];
  if (dictHit) {
    return { entry: dictHit, phraseEntry };
  }

  // 2. Offline Sindhi Lexicon hit (English -> Sindhi or Sindhi -> English)
  if (!isSindhi && OFFLINE_SINDHI_LEXICON[lower]) {
    const lex = OFFLINE_SINDHI_LEXICON[lower];
    return {
      entry: {
        key: lower,
        word: cleaned,
        sindhiMain: lex.sd,
        sindhiAlternatives: lex.alt ? [lex.alt] : [],
        englishExplanation: `"${cleaned}" (${lex.pos}) used in "${sentence}".`,
        partOfSpeech: lex.pos,
        contextualRole: `Functions as a ${lex.pos.toLowerCase()} in this sentence.`,
        grammarNotes: 'Provided by the Offline Sindhi Word Model.',
        examples: [{ en: sentence, sd: `${cleaned} → ${lex.sd}` }],
      },
      phraseEntry,
    };
  }

  const sdLookupKey = cleaned.replace(/[\u200B-\u200D\u2060]/g, '');
  const revHit = SINDHI_REVERSE_LEXICON[cleaned] || SINDHI_REVERSE_LEXICON[sdLookupKey];
  if (isSindhi && revHit) {
    const rev = revHit;
    return {
      entry: {
        key: cleaned,
        word: cleaned,
        sindhiMain: rev.en,
        englishEquivalent: rev.en,
        sindhiAlternatives: [],
        englishExplanation: `Sindhi word "${cleaned}" corresponds to "${rev.en}" (${rev.pos}) in this context.`,
        partOfSpeech: rev.pos,
        contextualRole: `Acts as ${rev.pos.toLowerCase()} in the Sindhi sentence.`,
        grammarNotes: 'Provided by the Offline Sindhi Word Model.',
        examples: [{ en: `${cleaned} → ${rev.en}`, sd: sentence }],
      },
      phraseEntry,
    };
  }

  // 3. Verb database match across V1–V5
  const verbHit = VERB_DATABASE.find(
    (v) =>
      v.v1 === lower ||
      v.v2 === lower ||
      v.v3 === lower ||
      v.v4 === lower ||
      v.v5 === lower
  );
  if (verbHit) {
    let formLabel = 'V1 (Base Form)';
    if (verbHit.v2 === lower && verbHit.v2 !== verbHit.v1) formLabel = 'V2 (Past Simple)';
    else if (verbHit.v3 === lower && verbHit.v3 !== verbHit.v1) formLabel = 'V3 (Past Participle)';
    else if (verbHit.v4 === lower) formLabel = 'V4 (-ing Form / Participle or Gerund)';
    else if (verbHit.v5 === lower) formLabel = 'V5 (3rd-Person Singular)';

    return {
      entry: {
        key: lower,
        word: cleaned,
        sindhiMain: verbHit.meaningSd,
        sindhiAlternatives: [],
        englishExplanation: `${formLabel} of the ${verbHit.type} verb "${verbHit.v1}" — ${verbHit.meaningEn}.`,
        partOfSpeech: `Verb (${formLabel})`,
        contextualRole: `Acts as ${verbHit.transitivity === 'both' ? 'transitive or intransitive' : verbHit.transitivity} action verb in this sentence.`,
        grammarNotes: `Verb forms: V1 ${verbHit.v1} · V2 ${verbHit.v2} · V3 ${verbHit.v3} · V4 ${verbHit.v4} · V5 ${verbHit.v5}.`,
        examples: [{ en: verbHit.exampleEn, sd: verbHit.exampleSd }],
        verbForms: {
          v1: verbHit.v1,
          v2: verbHit.v2,
          v3: verbHit.v3,
          v4: verbHit.v4,
          v5: verbHit.v5,
        },
        collocations: [`to ${verbHit.v1}`, `can ${verbHit.v1}`],
      },
      phraseEntry,
    };
  }

  // 4. Proper noun heuristic (capitalized word not at start of sentence or known proper noun)
  const words = sentence.split(/\s+/).map(cleanToken).filter(Boolean);
  const wordIdx = words.findIndex((w) => w.toLowerCase() === lower);
  const looksLikeMidSentenceProperNoun =
    !isSindhi && wordIdx > 0 && /^[A-Z][a-z]+$/.test(cleaned);

  if (PROPER_NOUNS.has(lower) || looksLikeMidSentenceProperNoun) {
    return {
      entry: {
        key: lower,
        word: cleaned,
        sindhiMain: `${cleaned} (ذاتي نالو / Proper Name)`,
        sindhiAlternatives: [],
        englishExplanation: `"${cleaned}" is used here as a proper noun (a specific person, language, or place name), so it is kept as a name rather than translated as an ordinary word.`,
        partOfSpeech: 'Proper Noun',
        contextualRole: 'Names a specific person, place, or entity.',
        grammarNotes: 'Always capitalize proper nouns in English.',
        examples: [{ en: sentence, sd: 'ذاتي نالا ترجمي ۾ ساڳيا رهندا آهن.' }],
        isProperNoun: true,
      },
      phraseEntry,
    };
  }

  // 5. Smart morphological fallback for unseen English or Sindhi words
  if (isSindhi) {
    return {
      entry: {
        key: cleaned,
        word: cleaned,
        sindhiMain: `${cleaned} (سنڌي لفظ)`,
        englishEquivalent: 'Context-dependent English equivalent (check sentence translation)',
        sindhiAlternatives: [],
        englishExplanation: `This Sindhi word appears in: "${sentence}". Look at its role (subject, object, or end-position verb/helping marker) to choose the matching English structure.`,
        partOfSpeech: 'Sindhi Word (Contextual)',
        contextualRole: 'Part of the Sindhi prompt sentence.',
        grammarNotes: 'Sindhi sentences generally follow Subject + Object + Verb order, while English follows Subject + Verb + Object.',
        examples: [{ en: 'Check the grammar hint or sentence breakdown for full English alignment.', sd: sentence }],
      },
      phraseEntry,
    };
  }

  // 5. Smart morphological & stem fallback via lookupOfflineMeaningSmart
  const smart = lookupOfflineMeaningSmart(cleaned, customDict);
  if (smart.found) {
    return {
      entry: {
        key: lower,
        word: cleaned,
        sindhiMain: smart.sindhiMeaning,
        sindhiAlternatives: [],
        englishExplanation: smart.stemUsed
          ? `"${cleaned}" comes from base word "${smart.stemUsed}" (${smart.pos}).`
          : `"${cleaned}" (${smart.pos}) in "${sentence}".`,
        partOfSpeech: smart.pos,
        contextualRole: `Functions as ${smart.pos.toLowerCase()} in this sentence.`,
        grammarNotes: smart.stemUsed
          ? `Matched offline root word "${smart.stemUsed}". You can edit or save a custom Sindhi meaning below.`
          : 'Matched by the Offline Sindhi Word Engine.',
        examples: [{ en: sentence, sd: `${cleaned} → ${smart.sindhiMeaning}` }],
      },
      phraseEntry,
    };
  }

  // English suffix hints
  let posHint = smart.pos || 'Vocabulary Word';
  let grammarHint =
    'Tap "Add Custom Sindhi Meaning" below to save this word to your offline dictionary forever.';
  if (lower.endsWith('ly')) {
    posHint = 'Adverb (typically modifies a verb or adjective)';
    grammarHint = 'Words ending in -ly often describe how, when, or how much an action happens.';
  } else if (lower.endsWith('ing')) {
    posHint = 'Verb (V4 -ing) / Gerund / Participle';
    grammarHint = 'After be-verbs it forms a continuous tense; as a subject or after prepositions it acts as a noun (gerund).';
  } else if (lower.endsWith('ed')) {
    posHint = 'Verb (V2 / V3 Regular) or Adjective';
    grammarHint = 'After have/has/had or be-passive it is V3; directly after a subject it is Past Simple V2.';
  }

  return {
    entry: {
      key: lower,
      word: cleaned,
      sindhiMain: `"${cleaned}" (معنيٰ شامل ڪريو)`,
      sindhiAlternatives: ['متبادل معنيٰ جملي جي سياق تي دارومدار رکي ٿي'],
      englishExplanation: `Contextual analysis for "${cleaned}" in "${sentence}".`,
      partOfSpeech: posHint,
      contextualRole: 'Active word in the current sentence.',
      grammarNotes: grammarHint,
      examples: [{ en: sentence, sd: 'مڪمل جملي جو سنڌي ترجمو سبق يا حل ۾ ڏسو.' }],
    },
    phraseEntry,
  };
}

function compactGloss(raw: string): string {
  const first = raw.split('/')[0].replace(/\(.*?\)/g, '').trim();
  if (!first) return raw.trim();
  return first.length > 20 ? `${first.slice(0, 19)}…` : first;
}

/**
 * Fast, concise inline word meaning for rendering under words in TappableSentence.
 * Returns null if no clean offline meaning exists for the token.
 */
export function getInlineWordMeaning(
  rawWord: string,
  lang: 'en' | 'sd',
  customDict?: Record<string, CustomDictEntry>
): string | null {
  const cleaned = cleanToken(rawWord);
  if (!cleaned || /^_+/.test(cleaned) || /^\d+$/.test(cleaned)) return null;

  if (lang === 'sd' || /[\u0600-\u06FF]/.test(cleaned)) {
    const sdNoJoin = cleaned.replace(/[\u200B-\u200D\u2060]/g, '');
    const rev = SINDHI_REVERSE_LEXICON[cleaned] || SINDHI_REVERSE_LEXICON[sdNoJoin];
    if (rev) return compactGloss(rev.en);
    const dictHit = WORD_DICTIONARY[cleaned] || WORD_DICTIONARY[sdNoJoin];
    if (dictHit?.englishEquivalent) return compactGloss(dictHit.englishEquivalent);
    return null;
  }

  const lower = cleaned.toLowerCase();
  if (customDict && customDict[lower]) {
    return compactGloss(customDict[lower].sd);
  }
  const dictHit = WORD_DICTIONARY[lower];
  if (dictHit) {
    return compactGloss(dictHit.sindhiMain);
  }
  if (OFFLINE_SINDHI_LEXICON[lower]) {
    return compactGloss(OFFLINE_SINDHI_LEXICON[lower].sd);
  }
  const verbHit = VERB_DATABASE.find(
    (v) =>
      v.v1 === lower ||
      v.v2 === lower ||
      v.v3 === lower ||
      v.v4 === lower ||
      v.v5 === lower
  );
  if (verbHit) {
    return compactGloss(verbHit.meaningSd);
  }
  const smart = lookupOfflineMeaningSmart(cleaned, customDict);
  if (smart.found) {
    return compactGloss(smart.sindhiMeaning);
  }
  return null;
}

