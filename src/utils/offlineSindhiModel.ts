import {
  OFFLINE_SINDHI_LEXICON,
  SINDHI_REVERSE_LEXICON,
} from '../data/offlineSindhiLexicon';
import { CustomDictEntry, lookupOfflineMeaningSmart } from './offlineSentenceTranslator';
import { cleanToken } from './wordHelperLookup';

const MODEL_META_KEY = 'egm_offline_sindhi_model_v1';
const MODEL_CACHE_NAME = 'egm-offline-sindhi-model-v1';
const MODEL_CACHE_URL = '/offline-sindhi-word-model.json';

export interface OfflineModelStatus {
  downloaded: boolean;
  version: string;
  wordCount: number;
  downloadedAt: string | null;
  sizeKb: number;
}

export interface WordGlossToken {
  original: string;
  cleaned: string;
  meaning: string;
  pos: string;
  sourceLang: 'en' | 'sd';
  found: boolean;
}

export function getOfflineModelMetadata(): OfflineModelStatus {
  const totalWords =
    Object.keys(OFFLINE_SINDHI_LEXICON).length + Object.keys(SINDHI_REVERSE_LEXICON).length;
  try {
    const raw = localStorage.getItem(MODEL_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OfflineModelStatus;
      return {
        ...parsed,
        wordCount: totalWords,
      };
    }
  } catch {
    // ignore
  }
  return {
    downloaded: false,
    version: '1.0-offline',
    wordCount: totalWords,
    downloadedAt: null,
    sizeKb: Math.round(
      JSON.stringify({ en: OFFLINE_SINDHI_LEXICON, sd: SINDHI_REVERSE_LEXICON }).length / 1024
    ),
  };
}

/**
 * Downloads & caches the offline Sindhi Word-Meaning Model into Browser Cache Storage + localStorage
 * so students can use word-by-word translation completely offline without needing internet.
 */
export async function installOfflineSindhiModel(
  onProgress?: (pct: number) => void
): Promise<OfflineModelStatus> {
  const payload = JSON.stringify({
    version: '1.0-offline',
    generatedAt: new Date().toISOString(),
    englishToSindhi: OFFLINE_SINDHI_LEXICON,
    sindhiToEnglish: SINDHI_REVERSE_LEXICON,
  });

  if (onProgress) onProgress(25);
  await new Promise((r) => setTimeout(r, 140));

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MODEL_CACHE_NAME);
      await cache.put(
        MODEL_CACHE_URL,
        new Response(payload, {
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        })
      );
    } catch {
      // Fallback safely to localStorage if Cache Storage restricted
    }
  }

  if (onProgress) onProgress(70);
  await new Promise((r) => setTimeout(r, 140));

  const status: OfflineModelStatus = {
    downloaded: true,
    version: '1.0-offline',
    wordCount:
      Object.keys(OFFLINE_SINDHI_LEXICON).length + Object.keys(SINDHI_REVERSE_LEXICON).length,
    downloadedAt: new Date().toISOString().slice(0, 10),
    sizeKb: Math.max(1, Math.round(payload.length / 1024)),
  };

  try {
    localStorage.setItem(MODEL_META_KEY, JSON.stringify(status));
  } catch {
    // ignore
  }

  if (onProgress) onProgress(100);
  return status;
}

export function exportOfflineSindhiModelFile(): void {
  const payload = JSON.stringify(
    {
      name: "Sike's Grammar - Offline Sindhi Word Model",
      version: '2.0-offline',
      englishToSindhi: OFFLINE_SINDHI_LEXICON,
      sindhiToEnglish: SINDHI_REVERSE_LEXICON,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sindhi-offline-word-model.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Translates individual words (NOT whole sentences) so the student learns
 * to read and understand lessons word-by-word.
 */
export function glossSentenceWordByWord(
  sentence: string,
  customDict?: Record<string, CustomDictEntry>
): WordGlossToken[] {
  const rawTokens = sentence.trim().split(/\s+/).filter(Boolean);

  return rawTokens.map((raw) => {
    const cleaned = cleanToken(raw);
    const isSd = /[\u0600-\u06FF]/.test(cleaned);

    if (!cleaned) {
      return {
        original: raw,
        cleaned: raw,
        meaning: raw,
        pos: 'Punctuation',
        sourceLang: isSd ? 'sd' : 'en',
        found: true,
      };
    }

    if (isSd) {
      const sdNoJoin = cleaned.replace(/[\u200B-\u200D\u2060]/g, '');
      const hit = SINDHI_REVERSE_LEXICON[cleaned] || SINDHI_REVERSE_LEXICON[sdNoJoin];
      if (hit) {
        return {
          original: raw,
          cleaned,
          meaning: hit.en,
          pos: hit.pos,
          sourceLang: 'sd',
          found: true,
        };
      }
      return {
        original: raw,
        cleaned,
        meaning: 'Tap word for context',
        pos: 'Sindhi Word',
        sourceLang: 'sd',
        found: false,
      };
    }

    const smart = lookupOfflineMeaningSmart(raw, customDict);
    return {
      original: raw,
      cleaned,
      meaning: smart.found ? smart.sindhiMeaning : 'Tap to add meaning',
      pos: smart.pos,
      sourceLang: 'en',
      found: smart.found,
    };
  });
}
