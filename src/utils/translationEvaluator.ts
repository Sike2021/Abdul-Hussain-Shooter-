import { EvaluationResult, LanguageDirection, TranslationQuestion } from '../types/grammar';

const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bdon't\b/gi, 'do not'],
  [/\bdoesn't\b/gi, 'does not'],
  [/\bdidn't\b/gi, 'did not'],
  [/\bcan't\b/gi, 'cannot'],
  [/\bcannot\b/gi, 'can not'],
  [/\bwon't\b/gi, 'will not'],
  [/\bshan't\b/gi, 'shall not'],
  [/\bisn't\b/gi, 'is not'],
  [/\baren't\b/gi, 'are not'],
  [/\bwasn't\b/gi, 'was not'],
  [/\bweren't\b/gi, 'were not'],
  [/\bhaven't\b/gi, 'have not'],
  [/\bhasn't\b/gi, 'has not'],
  [/\bhadn't\b/gi, 'had not'],
  [/\bwouldn't\b/gi, 'would not'],
  [/\bshouldn't\b/gi, 'should not'],
  [/\bi'm\b/gi, 'i am'],
  [/\byou're\b/gi, 'you are'],
  [/\bthey're\b/gi, 'they are'],
  [/\bwe're\b/gi, 'we are'],
  [/\bhe's\b/gi, 'he is'],
  [/\bshe's\b/gi, 'she is'],
  [/\bit's\b/gi, 'it is'],
];

export function normalizeEnglish(text: string): string {
  let out = text.trim().replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  for (const [pattern, replacement] of CONTRACTIONS) {
    out = out.replace(pattern, replacement);
  }
  return out
    .toLowerCase()
    .replace(/[.,!?;:"'()[\]-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSindhi(text: string): string {
  return text
    .trim()
    // Remove Arabic diacritics / tatweel
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    // Normalize common keyboard variations in Sindhi/Arabic script
    .replace(/ك/g, 'ک')
    .replace(/ڪ/g, 'ک')
    .replace(/ي|ى|ی/g, 'ي')
    .replace(/ھ|ہ|ه/g, 'ه')
    .replace(/آ|أ|إ/g, 'ا')
    .replace(/[.,!?;:"'()؟،۔]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string, direction: LanguageDirection): string[] {
  const normalized = direction === 'sd-to-en' ? normalizeEnglish(text) : normalizeSindhi(text);
  return normalized.split(' ').filter(Boolean);
}

function tokenOverlapScore(studentTokens: string[], targetTokens: string[]): number {
  if (studentTokens.length === 0 || targetTokens.length === 0) return 0;
  const targetSet = new Set(targetTokens);
  const matches = studentTokens.filter((t) => targetSet.has(t)).length;
  const recall = matches / targetTokens.length;
  const precision = matches / studentTokens.length;
  return (recall + precision) / 2;
}

export function evaluateTranslationLocal(
  question: TranslationQuestion,
  rawStudentAnswer: string
): EvaluationResult {
  const studentAnswer = rawStudentAnswer.trim();
  const primaryCorrect = question.acceptedAnswers[0] || '';
  const alternatives = question.acceptedAnswers.slice(1);

  if (!studentAnswer) {
    return {
      status: 'incorrect',
      scoreRatio: 0,
      pointsEarned: 0,
      studentAnswer: '',
      correctedAnswer: primaryCorrect,
      suggestedAlternatives: alternatives,
      feedbackEn: 'Please type your translation before submitting.',
      feedbackSd: 'جواب موڪلڻ کان اڳ پنهنجو ترجمو لکو.',
      explanationEn: question.explanationEn,
      explanationSd: question.explanationSd,
    };
  }

  const normalizer = question.direction === 'sd-to-en' ? normalizeEnglish : normalizeSindhi;
  const normStudent = normalizer(studentAnswer);

  // 1. Exact / normalized match against all accepted answers (ignores punctuation & capitalization)
  for (const accepted of question.acceptedAnswers) {
    if (normStudent === normalizer(accepted)) {
      return {
        status: 'correct',
        scoreRatio: 1,
        pointsEarned: question.points,
        studentAnswer,
        correctedAnswer: primaryCorrect,
        suggestedAlternatives: alternatives,
        feedbackEn: 'Excellent! Your grammar, word order, and meaning are spot-on.',
        feedbackSd: 'شاباش! توهان جو گرامر، لفظن جي ترتيب ۽ معنيٰ بالڪل صحيح آهي.',
        explanationEn: question.explanationEn,
        explanationSd: question.explanationSd,
      };
    }
  }

  // 2. Check best overlap across accepted answers
  const studentTokens = tokenize(studentAnswer, question.direction);
  let bestOverlap = 0;
  let bestTarget = primaryCorrect;

  for (const accepted of question.acceptedAnswers) {
    const overlap = tokenOverlapScore(studentTokens, tokenize(accepted, question.direction));
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      bestTarget = accepted;
    }
  }

  // Diagnostic grammar checks for English output
  const issuesEn: string[] = [];
  const issuesSd: string[] = [];

  if (question.direction === 'sd-to-en') {
    if (/\b(can|should|must|will|would|could|may|might)\s+[a-z]+(s|es|ed|ing)\b/i.test(studentAnswer)) {
      issuesEn.push('Use base verb V1 after modal verbs (no -s, -ed, or -ing).');
      issuesSd.push('موڊل فعل کان پوءِ هميشه V1 لڳندي آهي (s/ed/ing نه لڳايو).');
    }
    if (/\b(does|did|do)\s+[a-z]+\s+[a-z]+(s|ed)\b/i.test(studentAnswer)) {
      issuesEn.push('After do/does/did in questions, keep the main verb in base form V1.');
      issuesSd.push('do/does/did کان پوءِ اصل فعل پهرين صورت V1 ۾ رهندو آهي.');
    }
    if (question.requiredKeywords && question.requiredKeywords.length > 0) {
      const missing = question.requiredKeywords.filter((kw) => !studentTokens.includes(kw));
      if (missing.length > 0 && missing.length <= 2) {
        issuesEn.push(`Check key word(s): ${missing.join(', ')}.`);
        issuesSd.push(`انهن اهم لفظن تي نظر وجهو: ${missing.join(', ')}.`);
      }
    }
  }

  // 3. Partial credit vs Review vs Incorrect
  if (bestOverlap >= 0.78 && issuesEn.length === 0) {
    // Very close phrasing not in preset list -> mark for review with encouraging partial credit
    return {
      status: 'review',
      scoreRatio: 0.8,
      pointsEarned: Math.round(question.points * 0.8),
      studentAnswer,
      correctedAnswer: bestTarget,
      suggestedAlternatives: question.acceptedAnswers,
      feedbackEn:
        'Your translation looks very close and may be a valid alternative expression. Marked for review—check the suggested phrasing below.',
      feedbackSd:
        'توهان جو ترجمو معنيٰ جي ويجهو آهي ۽ شايد متبادل طور صحيح هجي. نظرثاني لاءِ نشان لڳايو ويو آهي—هيٺ ڏنل تجويز سان ملايو.',
      explanationEn: question.explanationEn,
      explanationSd: question.explanationSd,
      isUncertain: true,
    };
  }

  if (bestOverlap >= 0.48) {
    const partialPoints = Math.max(5, Math.round(question.points * 0.55));
    return {
      status: 'partial',
      scoreRatio: 0.55,
      pointsEarned: partialPoints,
      studentAnswer,
      correctedAnswer: bestTarget,
      suggestedAlternatives: alternatives,
      feedbackEn:
        issuesEn.length > 0
          ? `Partly correct! ${issuesEn.join(' ')}`
          : 'Partly correct—your main idea is right, but check the tense, helping verb, or word order.',
      feedbackSd:
        issuesSd.length > 0
          ? `جزوي طور صحيح! ${issuesSd.join(' ')}`
          : 'جزوي طور صحيح—توهان جو خيال ويجهو آهي، پر زمان، مددگار فعل يا لفظن جي ترتيب چيڪ ڪريو.',
      explanationEn: question.explanationEn,
      explanationSd: question.explanationSd,
    };
  }

  return {
    status: 'incorrect',
    scoreRatio: 0,
    pointsEarned: 0,
    studentAnswer,
    correctedAnswer: bestTarget,
    suggestedAlternatives: alternatives,
    feedbackEn:
      issuesEn.length > 0
        ? `Not quite yet. ${issuesEn.join(' ')}`
        : 'Needs another look—compare your answer with the suggested translation below.',
    feedbackSd:
      issuesSd.length > 0
        ? `اڃا مڪمل صحيح ناهي. ${issuesSd.join(' ')}`
        : 'اڃا بهتر ٿي سگهي ٿو—هيٺ ڏنل صحيح/تجويز ڪيل ترجمي سان پنهنجو جواب ملايو.',
    explanationEn: question.explanationEn,
    explanationSd: question.explanationSd,
  };
}

/**
 * Computes exact closest mathematical 70% Sindhi->English and 30% English->Sindhi counts.
 */
export function get7030Distribution(totalCount: number): {
  sdToEnCount: number;
  enToSdCount: number;
  roundingNote: string;
} {
  const safeTotal = Math.max(1, totalCount);
  const sdToEnCount = Math.round(safeTotal * 0.7);
  const enToSdCount = safeTotal - sdToEnCount;
  const exactNote =
    (sdToEnCount / safeTotal) * 100 === 70
      ? `Exact 70/30 split (${sdToEnCount} Sindhi→English, ${enToSdCount} English→Sindhi).`
      : `Closest mathematical 70/30 split via standard rounding: round(${safeTotal} × 0.70) = ${sdToEnCount} Sindhi→English and ${enToSdCount} English→Sindhi.`;

  return { sdToEnCount, enToSdCount, roundingNote: exactNote };
}

export function build7030Set<T extends { direction: LanguageDirection }>(
  pool: T[],
  totalCount: number
): { items: T[]; sdToEnCount: number; enToSdCount: number; roundingNote: string } {
  const { sdToEnCount, enToSdCount, roundingNote } = get7030Distribution(totalCount);
  const sdPool = [...pool.filter((q) => q.direction === 'sd-to-en')];
  const enPool = [...pool.filter((q) => q.direction === 'en-to-sd')];

  const shuffle = <X,>(arr: X[]) => [...arr].sort(() => Math.random() - 0.5);
  const pickedSd = shuffle(sdPool);
  const pickedEn = shuffle(enPool);

  const selected: T[] = [];
  for (let i = 0; i < sdToEnCount && pickedSd.length > 0; i++) {
    selected.push(pickedSd[i % pickedSd.length]);
  }
  for (let i = 0; i < enToSdCount && pickedEn.length > 0; i++) {
    selected.push(pickedEn[i % pickedEn.length]);
  }

  return {
    items: shuffle(selected),
    sdToEnCount,
    enToSdCount,
    roundingNote,
  };
}
