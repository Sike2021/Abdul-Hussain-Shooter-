export interface PronunciationGuide {
  phonetic: string;
  sindhiPronunciation: string;
  tip?: string;
}

const CURATED_PRONUNCIATION: Record<string, PronunciationGuide> = {
  know: { phonetic: 'noh', sindhiPronunciation: 'نو', tip: 'Silent "k"' },
  knew: { phonetic: 'nyoo', sindhiPronunciation: 'نيو', tip: 'Silent "k"' },
  known: { phonetic: 'nohn', sindhiPronunciation: 'نون', tip: 'Silent "k"' },
  knowledge: { phonetic: 'NOL-ij', sindhiPronunciation: 'ناليج', tip: 'Silent "k" & soft "dg"' },
  honest: { phonetic: 'ON-ist', sindhiPronunciation: 'آڻيسٽ', tip: 'Silent "h"' },
  honesty: { phonetic: 'ON-i-stee', sindhiPronunciation: 'آڻيسٽي', tip: 'Silent "h"' },
  hour: { phonetic: 'OW-er', sindhiPronunciation: 'آور', tip: 'Silent "h"' },
  hours: { phonetic: 'OW-erz', sindhiPronunciation: 'آورز', tip: 'Silent "h"' },
  write: { phonetic: 'ryt', sindhiPronunciation: 'رائيٽ', tip: 'Silent "w"' },
  writes: { phonetic: 'ryts', sindhiPronunciation: 'رائيٽس', tip: 'Silent "w"' },
  wrote: { phonetic: 'roht', sindhiPronunciation: 'روٽ', tip: 'Silent "w"' },
  written: { phonetic: 'RIT-un', sindhiPronunciation: 'رِٽن', tip: 'Silent "w"' },
  writing: { phonetic: 'RY-ting', sindhiPronunciation: 'رائيٽنگ', tip: 'Silent "w"' },
  listen: { phonetic: 'LIS-un', sindhiPronunciation: 'لِسِن', tip: 'Silent "t"' },
  often: { phonetic: 'OF-un', sindhiPronunciation: 'آفِن', tip: 'Usually silent "t"' },
  island: { phonetic: 'EYE-lund', sindhiPronunciation: 'آئيلينڊ', tip: 'Silent "s"' },
  would: { phonetic: 'wud', sindhiPronunciation: 'وُڊ', tip: 'Silent "l"' },
  should: { phonetic: 'shud', sindhiPronunciation: 'شُڊ', tip: 'Silent "l"' },
  could: { phonetic: 'kud', sindhiPronunciation: 'ڪُڊ', tip: 'Silent "l"' },
  through: { phonetic: 'throo', sindhiPronunciation: 'ٿرو', tip: 'Silent "gh"' },
  thought: { phonetic: 'thawt', sindhiPronunciation: 'ٿاٽ', tip: 'Silent "gh"' },
  bright: { phonetic: 'bryt', sindhiPronunciation: 'برائيٽ', tip: 'Silent "gh"' },
  night: { phonetic: 'nyt', sindhiPronunciation: 'نائيٽ', tip: 'Silent "gh"' },
  light: { phonetic: 'lyt', sindhiPronunciation: 'لائيٽ', tip: 'Silent "gh"' },
  right: { phonetic: 'ryt', sindhiPronunciation: 'رائيٽ', tip: 'Silent "gh"' },
  school: { phonetic: 'skool', sindhiPronunciation: 'اسڪول', tip: '"ch" sounds like "k"' },
  teacher: { phonetic: 'TEE-cher', sindhiPronunciation: 'ٽيچر' },
  student: { phonetic: 'STYOO-dunt', sindhiPronunciation: 'اسٽيوڊنٽ' },
  students: { phonetic: 'STYOO-dunts', sindhiPronunciation: 'اسٽيوڊنٽس' },
  water: { phonetic: 'WAW-ter', sindhiPronunciation: 'واٽر' },
  bicycle: { phonetic: 'BY-si-kul', sindhiPronunciation: 'بائيسائيڪل' },
  because: { phonetic: 'bi-KAWZ', sindhiPronunciation: 'بڪاز' },
  friend: { phonetic: 'frend', sindhiPronunciation: 'فرينڊ', tip: '"ie" sounds like short "e"' },
  friends: { phonetic: 'frendz', sindhiPronunciation: 'فرينڊز' },
  people: { phonetic: 'PEE-pul', sindhiPronunciation: 'پيپُل' },
  beautiful: { phonetic: 'BYOO-ti-ful', sindhiPronunciation: 'بيوٽيفل' },
  question: { phonetic: 'KWES-chun', sindhiPronunciation: 'ڪوئيسچن' },
  language: { phonetic: 'LANG-gwij', sindhiPronunciation: 'لئنگويج' },
  english: { phonetic: 'ING-glish', sindhiPronunciation: 'انگريزي / انگلش' },
  future: { phonetic: 'FYOO-cher', sindhiPronunciation: 'فيوچر' },
  nature: { phonetic: 'NAY-cher', sindhiPronunciation: 'نيچر' },
  country: { phonetic: 'KUN-tree', sindhiPronunciation: 'ڪنٽري' },
  earth: { phonetic: 'urth', sindhiPronunciation: 'ارٿ' },
  enough: { phonetic: 'i-NUF', sindhiPronunciation: 'اِنَف', tip: '"gh" sounds like "f"' },
  laugh: { phonetic: 'laf', sindhiPronunciation: 'لاف', tip: '"gh" sounds like "f"' },
  laughed: { phonetic: 'laft', sindhiPronunciation: 'لافٽ' },
  sunlight: { phonetic: 'SUN-lyt', sindhiPronunciation: 'سن لائيٽ' },
  important: { phonetic: 'im-POR-tunt', sindhiPronunciation: 'امپورٽنٽ' },
  remember: { phonetic: 'ri-MEM-ber', sindhiPronunciation: 'رِميمبر' },
  woodcutter: { phonetic: 'WUD-kut-er', sindhiPronunciation: 'وُڊ ڪَٽر' },
  appeared: { phonetic: 'uh-PEERD', sindhiPronunciation: 'اپيئرڊ' },
  rewarded: { phonetic: 'ri-WOR-did', sindhiPronunciation: 'رِوارڊڊ' },
  every: { phonetic: 'EV-ree', sindhiPronunciation: 'ايوري' },
  always: { phonetic: 'AWL-wayz', sindhiPronunciation: 'آلويز' },
  therefore: { phonetic: 'THAIR-for', sindhiPronunciation: 'ديئر فور' },
  although: { phonetic: 'awl-THOH', sindhiPronunciation: 'آلدو' },
  together: { phonetic: 'tuh-GETH-er', sindhiPronunciation: 'ٽوگيدر' },
  the: { phonetic: 'thuh / thee', sindhiPronunciation: 'دَ / دِي' },
  there: { phonetic: 'thair', sindhiPronunciation: 'ديئر' },
  their: { phonetic: 'thair', sindhiPronunciation: 'ديئر' },
  they: { phonetic: 'thay', sindhiPronunciation: 'دي' },
  was: { phonetic: 'wuz', sindhiPronunciation: 'واز' },
  were: { phonetic: 'wur', sindhiPronunciation: 'وَر' },
  have: { phonetic: 'hav', sindhiPronunciation: 'هيو' },
  does: { phonetic: 'duz', sindhiPronunciation: 'ڊَز' },
  said: { phonetic: 'sed', sindhiPronunciation: 'سيڊ' },
  one: { phonetic: 'wun', sindhiPronunciation: 'وَن' },
  once: { phonetic: 'wuns', sindhiPronunciation: 'وَنس' },
};

/**
 * Generates an offline phonetic + approximate Sindhi pronunciation guide for any English word.
 */
export function getEnglishPronunciationGuide(rawWord: string): PronunciationGuide {
  const cleaned = rawWord.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
  if (!cleaned) {
    return { phonetic: rawWord, sindhiPronunciation: rawWord };
  }

  if (CURATED_PRONUNCIATION[cleaned]) {
    return CURATED_PRONUNCIATION[cleaned];
  }

  let tip: string | undefined;
  let phon = cleaned;

  if (phon.startsWith('kn')) {
    phon = phon.slice(1);
    tip = 'Silent "k"';
  } else if (phon.startsWith('wr')) {
    phon = phon.slice(1);
    tip = 'Silent "w"';
  }

  phon = phon
    .replace(/tion$/, 'shun')
    .replace(/sion$/, 'zhun')
    .replace(/igh/g, 'ai')
    .replace(/ph/g, 'f')
    .replace(/oo/g, 'oo')
    .replace(/ee/g, 'ee')
    .replace(/ea/g, 'ee')
    .replace(/ai/g, 'ay')
    .replace(/ay/g, 'ay')
    .replace(/ch/g, 'ch')
    .replace(/sh/g, 'sh')
    .replace(/th/g, 'th')
    .replace(/qu/g, 'kw')
    .replace(/ck/g, 'k')
    .replace(/([a-z])e$/, '$1');

  // Lightweight phonetic-to-Sindhi character mapping for offline learners
  let sd = phon
    .replace(/shun/g, 'شن')
    .replace(/zhun/g, 'زن')
    .replace(/ing/g, 'نگ')
    .replace(/ch/g, 'چ')
    .replace(/sh/g, 'ش')
    .replace(/th/g, 'ٿ')
    .replace(/kw/g, 'ڪو')
    .replace(/oo/g, 'و')
    .replace(/ee/g, 'ي')
    .replace(/ay/g, 'ي')
    .replace(/ai/g, 'ائي')
    .replace(/a/g, 'ا')
    .replace(/b/g, 'ب')
    .replace(/c/g, 'ڪ')
    .replace(/d/g, 'ڊ')
    .replace(/e/g, 'ي')
    .replace(/f/g, 'ف')
    .replace(/g/g, 'گ')
    .replace(/h/g, 'ه')
    .replace(/i/g, 'اِ')
    .replace(/j/g, 'ج')
    .replace(/k/g, 'ڪ')
    .replace(/l/g, 'ل')
    .replace(/m/g, 'م')
    .replace(/n/g, 'ن')
    .replace(/o/g, 'و')
    .replace(/p/g, 'پ')
    .replace(/r/g, 'ر')
    .replace(/s/g, 'س')
    .replace(/t/g, 'ٽ')
    .replace(/u/g, 'اَ')
    .replace(/v/g, 'و')
    .replace(/w/g, 'و')
    .replace(/x/g, 'ڪس')
    .replace(/y/g, 'ي')
    .replace(/z/g, 'ز');

  return {
    phonetic: phon,
    sindhiPronunciation: sd,
    tip,
  };
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function pickBestEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  return (
    voices.find((v) => v.localService && v.lang.toLowerCase().startsWith('en-gb')) ||
    voices.find((v) => v.localService && v.lang.toLowerCase().startsWith('en-us')) ||
    voices.find((v) => v.localService && v.lang.toLowerCase().startsWith('en')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speech cancel edge errors
    }
  }
}

export function speakWordOffline(word: string, rate = 0.9): boolean {
  if (!isSpeechSupported() || !word.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    const voice = pickBestEnglishVoice();
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || 'en-US';
    utter.rate = rate;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function speakSentencesQueue(
  sentences: string[],
  startIndex: number,
  rate: number,
  callbacks: {
    onSentenceStart?: (index: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): () => void {
  if (!isSpeechSupported() || sentences.length === 0) {
    callbacks.onError?.();
    return () => {};
  }

  let cancelled = false;
  window.speechSynthesis.cancel();

  const speakAt = (idx: number) => {
    if (cancelled || idx >= sentences.length) {
      if (!cancelled) callbacks.onEnd?.();
      return;
    }

    const text = sentences[idx].trim();
    if (!text) {
      speakAt(idx + 1);
      return;
    }

    callbacks.onSentenceStart?.(idx);
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickBestEnglishVoice();
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || 'en-US';
    utter.rate = rate;
    utter.pitch = 1;

    utter.onend = () => {
      if (!cancelled) speakAt(idx + 1);
    };
    utter.onerror = () => {
      if (!cancelled) {
        callbacks.onError?.();
      }
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      callbacks.onError?.();
    }
  };

  speakAt(startIndex);

  return () => {
    cancelled = true;
    stopSpeech();
  };
}
