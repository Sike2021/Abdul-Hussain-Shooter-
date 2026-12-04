import { ALL_GRAMMAR_MODULES } from '../data/curriculumModulesPartB';
import { NavSection, StudentState } from '../types/grammar';

const RESUME_CODE_PREFIX = 'SIKE1:';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeStudentResumeCode(state: StudentState): string {
  const json = JSON.stringify(state);
  const utf8 = new TextEncoder().encode(json);
  return `${RESUME_CODE_PREFIX}${bytesToBase64(utf8)}`;
}

export function decodeStudentResumeCode(raw: string): Partial<StudentState> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    let parsed: unknown;
    if (trimmed.startsWith(RESUME_CODE_PREFIX)) {
      const payload = trimmed.slice(RESUME_CODE_PREFIX.length).trim();
      const bytes = base64ToBytes(payload);
      const json = new TextDecoder().decode(bytes);
      parsed = JSON.parse(json);
    } else if (trimmed.startsWith('{')) {
      parsed = JSON.parse(trimmed);
    } else {
      return null;
    }

    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Partial<StudentState>;
    if (
      typeof obj.xp !== 'number' &&
      !Array.isArray(obj.completedLessonIds) &&
      !Array.isArray(obj.wordBank) &&
      !Array.isArray(obj.learnedSentences)
    ) {
      return null;
    }
    return obj;
  } catch {
    return null;
  }
}

export function computeOverallStudentAccuracy(state: StudentState): {
  attempts: number;
  correct: number;
  accuracyPct: number;
} {
  const topicTotals = Object.values(state.topicStats).reduce(
    (acc, t) => ({
      attempts: acc.attempts + (t.attempts || 0),
      correct: acc.correct + (t.correct || 0),
    }),
    { attempts: 0, correct: 0 }
  );

  if (topicTotals.attempts > 0) {
    return {
      attempts: topicTotals.attempts,
      correct: topicTotals.correct,
      accuracyPct: Math.round((topicTotals.correct / topicTotals.attempts) * 100),
    };
  }

  const trAttempts = state.sdToEnStats.attempts + state.enToSdStats.attempts;
  const trCorrect = state.sdToEnStats.correct + state.enToSdStats.correct;
  return {
    attempts: trAttempts,
    correct: trCorrect,
    accuracyPct: trAttempts > 0 ? Math.round((trCorrect / trAttempts) * 100) : 0,
  };
}

export function computeStudentGrade(state: StudentState): {
  grade: string;
  accuracyPct: number;
  labelEn: string;
  labelSd: string;
} {
  const { attempts, accuracyPct } = computeOverallStudentAccuracy(state);

  if (attempts === 0 && state.xp === 0) {
    return {
      grade: 'New',
      accuracyPct: 0,
      labelEn: 'Start solving to unlock your grade',
      labelSd: 'پنهنجو گريڊ حاصل ڪرڻ لاءِ مشق شروع ڪريو',
    };
  }

  if (accuracyPct >= 90 && state.xp >= 150) {
    return {
      grade: 'A+',
      accuracyPct,
      labelEn: 'Outstanding Mastery',
      labelSd: 'شاندار ڪارڪردگي (A+)',
    };
  }
  if (accuracyPct >= 80) {
    return {
      grade: 'A',
      accuracyPct,
      labelEn: 'Excellent Student',
      labelSd: 'بهترين شاگرد (A)',
    };
  }
  if (accuracyPct >= 70) {
    return {
      grade: 'B+',
      accuracyPct,
      labelEn: 'Strong Progress',
      labelSd: 'مضبوط ترقي (B+)',
    };
  }
  if (accuracyPct >= 55) {
    return {
      grade: 'B',
      accuracyPct,
      labelEn: 'Steady Learner',
      labelSd: 'لڳاتار سکندڙ (B)',
    };
  }
  return {
    grade: 'C',
    accuracyPct,
    labelEn: 'Building Foundations',
    labelSd: 'بنياد مضبوط ڪري رهيو آهي (C)',
  };
}

export interface ResumeSummaryInfo {
  section: NavSection;
  titleEn: string;
  titleSd: string;
  detailEn: string;
  detailSd: string;
}

export function getResumeSummary(state: StudentState): ResumeSummaryInfo | null {
  const rs = state.resumeState;
  if (!rs) return null;

  if (
    rs.dailyTestSession &&
    rs.dailyTestSession.phase === 'active' &&
    rs.dailyTestSession.items.length > 0 &&
    rs.dailyTestSession.idx < rs.dailyTestSession.items.length
  ) {
    const dt = rs.dailyTestSession;
    return {
      section: 'daily-test',
      titleEn: `Resume Daily Test · ${dt.focus}`,
      titleSd: `روزانو ٽيسٽ جاري رکو · ${dt.focus}`,
      detailEn: `Question ${dt.idx + 1} of ${dt.items.length} saved (${dt.results.reduce((s, r) => s + r.points, 0)} pts earned so far)`,
      detailSd: `سوال ${dt.idx + 1} مان ${dt.items.length} محفوظ آهي`,
    };
  }

  if (
    rs.arenaSession &&
    rs.arenaSession.questionIds.length > 0 &&
    rs.arenaSession.currentIndex < rs.arenaSession.questionIds.length
  ) {
    const ar = rs.arenaSession;
    const pts = ar.roundResults.reduce((s, r) => s + r.res.pointsEarned, 0);
    return {
      section: 'arena',
      titleEn: ar.mixedChallengeMode
        ? 'Resume Translation Mix'
        : `Resume Arena Level ${ar.selectedLevel}`,
      titleSd: `ترجمي جو ميدان جاري رکو (ليول ${ar.selectedLevel})`,
      detailEn: `Question ${ar.currentIndex + 1} of ${ar.questionIds.length} · ${pts} pts in current round`,
      detailSd: `سوال ${ar.currentIndex + 1} مان ${ar.questionIds.length} محفوظ آهي`,
    };
  }

  if (rs.lessonProgress?.moduleId) {
    const mod = ALL_GRAMMAR_MODULES.find((m) => m.id === rs.lessonProgress?.moduleId);
    const unit = mod?.units[rs.lessonProgress.unitIdx || 0];
    if (mod && unit) {
      return {
        section: 'lessons',
        titleEn: `Resume Lesson · ${unit.title}`,
        titleSd: `سبق جاري رکو · ${unit.titleSd}`,
        detailEn: `Module ${mod.number}: ${mod.title}`,
        detailSd: `ماڊيول ${mod.number}: ${mod.titleSd}`,
      };
    }
  }

  if (rs.gamesSession && rs.gamesSession.sessionAttempts > 0) {
    const g = rs.gamesSession;
    return {
      section: 'games',
      titleEn: `Resume Game ${g.activeGame}`,
      titleSd: `گيم ${g.activeGame} جاري رکو`,
      detailEn: `Question #${g.index + 1} · Session score ${g.sessionScore} pts`,
      detailSd: `سوال #${g.index + 1} · سيشن اسڪور ${g.sessionScore}`,
    };
  }

  if (rs.lastSection && rs.lastSection !== 'dashboard') {
    const labels: Partial<Record<NavSection, { en: string; sd: string }>> = {
      studio: { en: 'Signify Chat & Translator', sd: 'سگنيفائي چيٽ ۽ مترجم' },
      'word-helper': { en: '3,700+ Sentences & Meanings', sd: '۳,۷۰۰+ جملا ۽ معنائون' },
      textbook: { en: 'Textbook Lesson Reader', sd: 'درسي ڪتاب جو سبق' },
      'word-bank': { en: 'Word Bank & Dictionary', sd: 'لفظن جو ذخيرو' },
      mistakes: { en: 'Mistake Notebook', sd: 'غلطين جي ڪاپي' },
      progress: { en: 'Scores & Progress', sd: 'اسڪور ۽ ترقي' },
    };
    const lbl = labels[rs.lastSection];
    if (lbl) {
      return {
        section: rs.lastSection,
        titleEn: `Continue in ${lbl.en}`,
        titleSd: `${lbl.sd} ۾ جاري رکو`,
        detailEn: 'Everything is saved on this device automatically.',
        detailSd: 'توهان جي سڄي سکيا هن ڊوائيس تي محفوظ آهي.',
      };
    }
  }

  return null;
}
