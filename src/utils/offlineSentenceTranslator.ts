import { OFFLINE_SINDHI_LEXICON } from '../data/offlineSindhiLexicon';
import { VERB_DATABASE } from '../data/verbDatabase';
import { cleanToken } from './wordHelperLookup';

export interface CustomDictEntry {
  sd: string;
  pos: string;
}

export interface SmartWordLookupResult {
  sindhiMeaning: string;
  pos: string;
  found: boolean;
  stemUsed?: string;
}

function lookupRawLexiconOrVerb(lower: string): { sd: string; pos: string } | null {
  if (OFFLINE_SINDHI_LEXICON[lower]) {
    return {
      sd: OFFLINE_SINDHI_LEXICON[lower].sd,
      pos: OFFLINE_SINDHI_LEXICON[lower].pos,
    };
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
    let pos = 'Verb (V1)';
    if (verbHit.v2 === lower && verbHit.v2 !== verbHit.v1) pos = 'Verb (V2 Past)';
    else if (verbHit.v3 === lower && verbHit.v3 !== verbHit.v1) pos = 'Verb (V3)';
    else if (verbHit.v4 === lower) pos = 'Verb (V4 -ing)';
    else if (verbHit.v5 === lower) pos = 'Verb (V5 -s)';
    return { sd: verbHit.meaningSd, pos };
  }
  return null;
}

/**
 * Resolves almost any English textbook word to an Arabic-script Sindhi meaning offline,
 * using custom overrides, 1,100+ lexicon words, irregular verb tables, and smart affix/stem rules.
 */
export function lookupOfflineMeaningSmart(
  rawToken: string,
  customDict?: Record<string, CustomDictEntry>
): SmartWordLookupResult {
  const cleaned = cleanToken(rawToken);
  const lower = cleaned.toLowerCase();

  if (!cleaned) {
    return { sindhiMeaning: rawToken, pos: 'Punctuation', found: true };
  }

  // 1. Custom student-saved offline word meanings take highest priority
  if (customDict && customDict[lower]) {
    return {
      sindhiMeaning: customDict[lower].sd,
      pos: customDict[lower].pos || 'Saved Word',
      found: true,
    };
  }

  // 2. Direct hit in lexicon or verb database
  const direct = lookupRawLexiconOrVerb(lower);
  if (direct) {
    return { sindhiMeaning: direct.sd, pos: direct.pos, found: true };
  }

  // 3. Numbers
  if (/^\d+([.,]\d+)?$/.test(cleaned)) {
    return { sindhiMeaning: `${cleaned} (عدد)`, pos: 'Number', found: true };
  }

  // 4. Possessive 's (e.g. Ali's, student's)
  if (lower.endsWith("'s") || lower.endsWith('’s')) {
    const base = lower.slice(0, -2);
    const baseHit = lookupRawLexiconOrVerb(base);
    if (baseHit) {
      return {
        sindhiMeaning: `${baseHit.sd.split('/')[0].trim()} جو / جي`,
        pos: 'Possessive Noun',
        found: true,
        stemUsed: base,
      };
    }
    return {
      sindhiMeaning: `${cleaned.slice(0, -2)} جو / جي`,
      pos: 'Possessive Name',
      found: true,
    };
  }

  // 5. Smart Suffix & Doubled-Consonant Stemming
  const candidates: Array<{ stem: string; posOverride?: string; prefixSd?: string; suffixSd?: string }> = [];

  if (lower.endsWith('ies') && lower.length > 4) {
    candidates.push({ stem: `${lower.slice(0, -3)}y`, posOverride: 'Noun / Verb' });
  }
  if (lower.endsWith('ied') && lower.length > 4) {
    candidates.push({ stem: `${lower.slice(0, -3)}y`, posOverride: 'Verb (Past)' });
  }
  if (lower.endsWith('ves') && lower.length > 4) {
    candidates.push({ stem: `${lower.slice(0, -3)}f`, posOverride: 'Plural Noun' });
    candidates.push({ stem: `${lower.slice(0, -3)}fe`, posOverride: 'Plural Noun' });
  }
  if (lower.endsWith('es') && lower.length > 3) {
    candidates.push({ stem: lower.slice(0, -2) });
  }
  if (lower.endsWith('s') && lower.length > 2) {
    candidates.push({ stem: lower.slice(0, -1) });
  }
  if (lower.endsWith('ing') && lower.length > 5) {
    const body = lower.slice(0, -3);
    candidates.push({ stem: body, posOverride: 'Verb (V4 -ing)', suffixSd: 'رهيو / واري' });
    candidates.push({ stem: `${body}e`, posOverride: 'Verb (V4 -ing)', suffixSd: 'رهيو / واري' });
    if (body.length >= 3 && body[body.length - 1] === body[body.length - 2]) {
      candidates.push({ stem: body.slice(0, -1), posOverride: 'Verb (V4 -ing)' });
    }
  }
  if (lower.endsWith('ed') && lower.length > 4) {
    const body = lower.slice(0, -2);
    candidates.push({ stem: body, posOverride: 'Verb (Past V2/V3)' });
    candidates.push({ stem: `${body}e`, posOverride: 'Verb (Past V2/V3)' });
    if (body.length >= 3 && body[body.length - 1] === body[body.length - 2]) {
      candidates.push({ stem: body.slice(0, -1), posOverride: 'Verb (Past V2/V3)' });
    }
  }
  if (lower.endsWith('er') && lower.length > 4) {
    const body = lower.slice(0, -2);
    candidates.push({ stem: body, posOverride: 'Comparative / Noun', prefixSd: 'وڌيڪ ' });
    candidates.push({ stem: `${body}e`, posOverride: 'Comparative / Noun', prefixSd: 'وڌيڪ ' });
    if (body.endsWith('i')) {
      candidates.push({ stem: `${body.slice(0, -1)}y`, posOverride: 'Comparative', prefixSd: 'وڌيڪ ' });
    }
  }
  if (lower.endsWith('est') && lower.length > 5) {
    const body = lower.slice(0, -3);
    candidates.push({ stem: body, posOverride: 'Superlative', prefixSd: 'سڀ کان ' });
    candidates.push({ stem: `${body}e`, posOverride: 'Superlative', prefixSd: 'سڀ کان ' });
    if (body.endsWith('i')) {
      candidates.push({ stem: `${body.slice(0, -1)}y`, posOverride: 'Superlative', prefixSd: 'سڀ کان ' });
    }
  }
  if (lower.endsWith('ly') && lower.length > 4) {
    const body = lower.slice(0, -2);
    candidates.push({ stem: body, posOverride: 'Adverb (-ly)', suffixSd: 'ءَ سان' });
    if (body.endsWith('i')) {
      candidates.push({ stem: `${body.slice(0, -1)}y`, posOverride: 'Adverb (-ly)', suffixSd: 'ءَ سان' });
    }
  }
  if (lower.endsWith('ness') && lower.length > 6) {
    candidates.push({ stem: lower.slice(0, -4), posOverride: 'Noun (-ness)' });
  }
  if (lower.endsWith('ful') && lower.length > 5) {
    candidates.push({ stem: lower.slice(0, -3), posOverride: 'Adjective (-ful)', suffixSd: ' سان ڀريل' });
  }
  if (lower.endsWith('less') && lower.length > 6) {
    candidates.push({ stem: lower.slice(0, -4), posOverride: 'Adjective (-less)', prefixSd: 'بنا ' });
  }

  // Prefixes un-, re-, dis-
  if (lower.startsWith('un') && lower.length > 4) {
    candidates.push({ stem: lower.slice(2), prefixSd: 'غير / نه ' });
  }
  if (lower.startsWith('re') && lower.length > 4) {
    candidates.push({ stem: lower.slice(2), prefixSd: 'ٻيهر ' });
  }
  if (lower.startsWith('dis') && lower.length > 5) {
    candidates.push({ stem: lower.slice(3), prefixSd: 'نه / الٽ ' });
  }

  for (const cand of candidates) {
    if (cand.stem.length < 2) continue;
    const hit = lookupRawLexiconOrVerb(cand.stem);
    if (hit) {
      const cleanBase = hit.sd.split('/')[0].trim();
      const meaning = `${cand.prefixSd || ''}${cleanBase}${cand.suffixSd || ''}`.trim();
      return {
        sindhiMeaning: meaning,
        pos: cand.posOverride || hit.pos,
        found: true,
        stemUsed: cand.stem,
      };
    }
  }

  // 6. Capitalized proper name fallback
  if (/^[A-Z][a-z]+$/.test(cleaned)) {
    return {
      sindhiMeaning: `${cleaned} (نالو)`,
      pos: 'Proper Noun',
      found: true,
    };
  }

  let fallbackPos = 'Vocabulary';
  if (lower.endsWith('ly')) fallbackPos = 'Adverb';
  else if (lower.endsWith('ing')) fallbackPos = 'Verb (-ing)';
  else if (lower.endsWith('ed')) fallbackPos = 'Verb (Past)';

  return {
    sindhiMeaning: `${cleaned} (معنيٰ شامل ڪريو)`,
    pos: fallbackPos,
    found: false,
  };
}

const POSTPOSITION_MAP: Record<string, string> = {
  in: '۾',
  on: 'تي',
  at: 'تي',
  to: 'ڏانهن / کي',
  into: 'اندر',
  from: 'کان',
  for: 'لاءِ',
  with: 'سان',
  by: 'ذريعي / طرفان',
  of: 'جو',
  near: 'جي ويجهو',
  under: 'هيٺ',
  over: 'مٿان',
  during: 'دوران',
  without: 'کان سواءِ',
  through: 'ذريعي',
  against: 'جي خلاف',
  around: 'چوڌاري',
  before: 'کان اڳ',
  after: 'کان پوءِ',
  about: 'جي باري ۾',
};

const CLAUSE_CONNECTORS: Record<string, string> = {
  and: '۽',
  but: 'پر',
  because: 'ڇاڪاڻ⁠ته',
  although: 'جيتوڻيڪ',
  however: 'جڏهن ته',
  therefore: 'تنهنڪري',
  so: 'تنهنڪري',
  when: 'جڏهن',
  while: 'جڏهن ته',
  if: 'جيڪڏهن',
  that: 'ته',
  or: 'يا',
};

const HELPER_WORDS = new Set([
  'am', 'is', 'are', 'was', 'were', 'has', 'have', 'had',
  'will', 'shall', 'can', 'could', 'should', 'must', 'may', 'might', 'would',
  'do', 'does', 'did',
]);

function translateClauseToSindhiSOV(
  clause: string,
  customDict?: Record<string, CustomDictEntry>
): string {
  let working = clause.trim();
  if (!working) return '';

  // Common idiomatic textbook starters
  const openerReplacements: Array<[RegExp, string]> = [
    [/^once upon a time,?\s*/i, 'هڪ ڀيري جو ذڪر آهي ته '],
    [/^one day,?\s*/i, 'هڪ ڏينهن '],
    [/^suddenly,?\s*/i, 'اوچتو '],
    [/^finally,?\s*/i, 'آخرڪار '],
    [/^therefore,?\s*/i, 'تنهنڪري '],
    [/^in the morning,?\s*/i, 'صبح جو '],
    [/^every day,?\s*/i, 'روزانو '],
  ];

  let prefixSd = '';
  for (const [rx, sd] of openerReplacements) {
    if (rx.test(working)) {
      prefixSd += sd;
      working = working.replace(rx, '').trim();
    }
  }

  const tokens = working.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return prefixSd.trim();

  // Separate prepositional phrases and main SVO pieces for natural Sindhi SOV order
  const subjectParts: string[] = [];
  const objectAndPrepParts: string[] = [];
  const verbParts: string[] = [];
  let seenVerb = false;
  let i = 0;

  while (i < tokens.length) {
    const raw = tokens[i];
    const clean = cleanToken(raw);
    const lower = clean.toLowerCase();

    if (!clean) {
      i += 1;
      continue;
    }

    // Skip English articles 'a', 'an', 'the' unless needed for clarity
    if (lower === 'a' || lower === 'an' || lower === 'the') {
      i += 1;
      continue;
    }

    // Prepositional phrase: Prep + Noun/Adj chunk -> Noun(s) + Postposition
    if (POSTPOSITION_MAP[lower] && i + 1 < tokens.length) {
      const postpos = POSTPOSITION_MAP[lower];
      const phraseWords: string[] = [];
      let j = i + 1;
      while (j < tokens.length) {
        const nextClean = cleanToken(tokens[j]);
        const nextLower = nextClean.toLowerCase();
        if (!nextClean) {
          j += 1;
          continue;
        }
        if (nextLower === 'a' || nextLower === 'an' || nextLower === 'the') {
          j += 1;
          continue;
        }
        if (POSTPOSITION_MAP[nextLower] || CLAUSE_CONNECTORS[nextLower] || HELPER_WORDS.has(nextLower)) {
          break;
        }
        const looked = lookupOfflineMeaningSmart(nextClean, customDict);
        phraseWords.push(looked.sindhiMeaning.split('/')[0].trim());
        j += 1;
        if (phraseWords.length >= 2) break;
      }
      if (phraseWords.length > 0) {
        objectAndPrepParts.push(`${phraseWords.join(' ')} ${postpos}`);
        i = j;
        continue;
      }
    }

    const info = lookupOfflineMeaningSmart(clean, customDict);
    const sdWord = info.sindhiMeaning.split('/')[0].replace(/\(.*?\)/g, '').trim() || clean;

    if (!seenVerb && (HELPER_WORDS.has(lower) || info.pos.startsWith('Verb') || info.pos.startsWith('Modal') || info.pos === 'Contraction')) {
      seenVerb = true;
      verbParts.push(sdWord);
    } else if (seenVerb && verbParts.length < 2 && (info.pos.startsWith('Verb') || lower === 'not')) {
      verbParts.push(sdWord);
    } else if (!seenVerb) {
      subjectParts.push(sdWord);
    } else {
      objectAndPrepParts.push(sdWord);
    }

    i += 1;
  }

  return [prefixSd.trim(), ...subjectParts, ...objectAndPrepParts, ...verbParts]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generates a complete Arabic-script Sindhi suggested translation for any English sentence.
 */
export function translateSentenceToSindhiOffline(
  sentence: string,
  customDict?: Record<string, CustomDictEntry>
): string {
  const trimmed = sentence.trim();
  if (!trimmed) return '';

  const isQuestion = trimmed.endsWith('?');
  const body = trimmed.replace(/[.!?]+$/, '').trim();

  // Split by clause connectors while keeping connectors
  const parts = body.split(/\b(and|but|because|although|however|therefore|so|when|while|if|that|or)\b/i);
  const translatedPieces: string[] = [];

  for (const part of parts) {
    const cleanPart = part.trim();
    if (!cleanPart) continue;
    const lowerPart = cleanPart.toLowerCase();
    if (CLAUSE_CONNECTORS[lowerPart]) {
      translatedPieces.push(CLAUSE_CONNECTORS[lowerPart]);
    } else {
      const subClauses = cleanPart.split(/,\s*/);
      const subTranslated = subClauses
        .map((sc) => translateClauseToSindhiSOV(sc, customDict))
        .filter(Boolean)
        .join('، ');
      if (subTranslated) translatedPieces.push(subTranslated);
    }
  }

  let result = translatedPieces.join(' ').replace(/\s+/g, ' ').trim();
  if (isQuestion && !result.startsWith('ڇا') && !result.startsWith('ڪير') && !result.startsWith('ڪٿي')) {
    result = `ڇا ${result}`;
  }
  return `${result}${isQuestion ? '؟' : '۔'}`;
}
