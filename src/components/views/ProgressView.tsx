import React, { useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Download,
  Gamepad2,
  Play,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Upload,
} from 'lucide-react';
import { ALL_GRAMMAR_MODULES } from '../../data/curriculumModulesPartB';
import { getRankInfo, RANK_LEVELS } from '../../store/useStudentStore';
import { NavSection, StudentState } from '../../types/grammar';
import {
  computeOverallStudentAccuracy,
  computeStudentGrade,
  decodeStudentResumeCode,
  encodeStudentResumeCode,
  getResumeSummary,
} from '../../utils/resumeBackup';
import { get7030Distribution } from '../../utils/translationEvaluator';
import { UILanguageMode } from '../../utils/uiLanguage';

interface ProgressViewProps {
  student: StudentState;
  uiLanguage?: UILanguageMode;
  onChangeStudentName: (name: string) => void;
  onRestoreBackup: (parsed: Partial<StudentState>) => void;
  onResetProgress: () => void;
  onNavigate?: (section: NavSection) => void;
}

const GAME_NAMES: Record<string, string> = {
  A: 'Game A · Choose Answer',
  B: 'Game B · Sentence Builder',
  C: 'Game C · Find Mistake',
  D: 'Game D · Translation Sprint',
  E: 'Game E · Make Sentence',
  F: 'Game F · Identify Tense',
  G: 'Game G · Voice & Narration',
};

function downloadScorecardPng(student: StudentState) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rank = getRankInfo(student.xp).current.rank;
  const grade = computeStudentGrade(student);
  const acc = computeOverallStudentAccuracy(student);
  const totalLessons = ALL_GRAMMAR_MODULES.reduce((a, m) => a + m.units.length, 0);

  ctx.fillStyle = '#F8F9FC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DFE4F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(28, 28, canvas.width - 56, canvas.height - 56, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4338CA';
  ctx.fillRect(28, 28, canvas.width - 56, 92);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px sans-serif';
  ctx.fillText("Sike's Grammar — Student Scorecard", 58, 72);
  ctx.font = '500 15px sans-serif';
  ctx.fillStyle = '#E0E7FF';
  ctx.fillText(
    `Student: ${student.customization.playerName}   ·   Rank: ${rank}   ·   Date: ${new Date().toISOString().slice(0, 10)}`,
    58,
    102
  );

  // Grade Box
  ctx.fillStyle = '#EEF1F8';
  ctx.beginPath();
  ctx.roundRect(58, 146, 170, 122, 16);
  ctx.fill();
  ctx.fillStyle = '#4E5673';
  ctx.font = '600 13px sans-serif';
  ctx.fillText('OVERALL GRADE', 84, 174);
  ctx.fillStyle = '#4338CA';
  ctx.font = '700 52px sans-serif';
  ctx.fillText(grade.grade, 108, 234);

  const metrics = [
    { label: 'TOTAL SCORE', val: `${student.xp} pts`, color: '#14182B' },
    { label: 'OVERALL ACCURACY', val: acc.attempts > 0 ? `${acc.accuracyPct}%` : '—', color: '#059669' },
    { label: 'BEST STREAK', val: `${student.bestStreak} in a row`, color: '#D97706' },
    { label: 'LESSONS DONE', val: `${student.completedLessonIds.length} / ${totalLessons}`, color: '#14182B' },
    { label: 'BEST DAILY TEST', val: `${student.scoreBoard?.bestDailyTestScore || 0} pts`, color: '#4338CA' },
    { label: 'BEST ARENA', val: `${student.scoreBoard?.bestArenaScore || 0} pts`, color: '#4338CA' },
  ];

  metrics.forEach((m, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 252 + col * 224;
    const y = 146 + row * 66;
    ctx.fillStyle = '#F8F9FC';
    ctx.strokeStyle = '#DFE4F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, 210, 56, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4E5673';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(m.label, x + 14, y + 20);
    ctx.fillStyle = m.color;
    ctx.font = '700 20px sans-serif';
    ctx.fillText(m.val, x + 14, y + 44);
  });

  // Game High Scores section
  ctx.fillStyle = '#14182B';
  ctx.font = '700 16px sans-serif';
  ctx.fillText('Grammar Games Personal Best Scores', 58, 314);

  const gameKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  gameKeys.forEach((gk, idx) => {
    const stat = student.scoreBoard?.gameHighScores?.[gk];
    const x = 58 + (idx % 4) * 214;
    const y = 332 + Math.floor(idx / 4) * 76;
    ctx.fillStyle = '#F8F9FC';
    ctx.strokeStyle = '#DFE4F0';
    ctx.beginPath();
    ctx.roundRect(x, y, 200, 62, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4E5673';
    ctx.font = '600 12px sans-serif';
    ctx.fillText(GAME_NAMES[gk], x + 12, y + 22);
    ctx.fillStyle = '#4338CA';
    ctx.font = '700 18px sans-serif';
    ctx.fillText(`Best: ${stat?.bestSession || 0} pts`, x + 12, y + 48);
  });

  ctx.fillStyle = '#4E5673';
  ctx.font = '500 12px sans-serif';
  ctx.fillText(
    "Generated offline by Sike's Grammar · English + سنڌي Bilingual Learning App",
    58,
    528
  );

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `student-scorecard-${student.customization.playerName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}.png`;
  link.click();
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  student,
  uiLanguage = 'bilingual',
  onChangeStudentName,
  onRestoreBackup,
  onResetProgress,
  onNavigate,
}) => {
  const isSd = uiLanguage === 'sd';
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resumeCodeInput, setResumeCodeInput] = useState('');
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);

  const rankInfo = getRankInfo(student.xp);
  const gradeInfo = computeStudentGrade(student);
  const overall = computeOverallStudentAccuracy(student);
  const resumeInfo = getResumeSummary(student);
  const totalLessons = ALL_GRAMMAR_MODULES.reduce((acc, m) => acc + m.units.length, 0);

  const today = new Date().toISOString().slice(0, 10);
  const todayPts =
    student.scoreBoard?.todayDate === today ? student.scoreBoard.todayPoints : 0;
  const todayCorrect =
    student.scoreBoard?.todayDate === today ? student.scoreBoard.todayCorrect : 0;
  const todayAttempts =
    student.scoreBoard?.todayDate === today ? student.scoreBoard.todayAttempts : 0;

  const sdPct =
    student.sdToEnStats.attempts > 0
      ? Math.round((student.sdToEnStats.correct / student.sdToEnStats.attempts) * 100)
      : 0;
  const enPct =
    student.enToSdStats.attempts > 0
      ? Math.round((student.enToSdStats.correct / student.enToSdStats.attempts) * 100)
      : 0;

  const topicEntries = Object.entries(student.topicStats).map(([topic, s]) => ({
    topic,
    attempts: s.attempts,
    correct: s.correct,
    pct: s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0,
  }));

  const strongestTopics = [...topicEntries]
    .filter((t) => t.pct >= 70)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  const reviseTopics = [...topicEntries]
    .filter((t) => t.pct < 70)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 4);

  const handleCopyResumeCode = async () => {
    setBackupError(null);
    try {
      const code = encodeStudentResumeCode(student);
      await navigator.clipboard.writeText(code);
      setBackupNotice(
        'Resume Code copied! Save it in Notes or WhatsApp — paste it on any phone to restore all scores & progress.'
      );
    } catch {
      const code = encodeStudentResumeCode(student);
      setResumeCodeInput(code);
      setBackupNotice('Generated your Resume Code below — copy & save it safely.');
    }
  };

  const handleDownloadBackupFile = () => {
    setBackupError(null);
    const blob = new Blob([JSON.stringify(student, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sikes-student-resume-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Downloaded full Student Resume Backup file (.json).');
  };

  const handleRestoreFromText = () => {
    setBackupError(null);
    setBackupNotice(null);
    const parsed = decodeStudentResumeCode(resumeCodeInput);
    if (!parsed) {
      setBackupError(
        'Invalid Resume Code or backup JSON. Make sure you pasted the full code starting with SIKE1:.'
      );
      return;
    }
    onRestoreBackup(parsed);
    setResumeCodeInput('');
    setBackupNotice('Progress & scores restored successfully!');
  };

  const handleRestoreFromFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError(null);
    setBackupNotice(null);
    try {
      const text = await file.text();
      const parsed = decodeStudentResumeCode(text);
      if (!parsed) {
        setBackupError('This file is not a valid Sike Grammar Student Resume backup.');
        return;
      }
      onRestoreBackup(parsed);
      setBackupNotice('All scores, lessons, words & Signify data restored from backup file!');
    } catch {
      setBackupError('Unable to read the selected backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
            {isSd ? 'شاگرد جو اسڪور بورڊ ۽ ريزيوم بيڪ اپ' : 'Student Scores, Grades & Resume Backup'}
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">
            Track your live scores, personal bests, and grades—and save or restore your Resume Code anytime so you never lose progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadScorecardPng(student)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Save Scorecard Picture (PNG)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E5673] hover:text-[#F43F5E] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-xl bg-[#F43F5E] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-xl border border-[#DFE4F0] bg-white px-3 py-2 text-xs font-semibold text-[#4E5673] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Student Scorecard Banner */}
      <section className="rounded-2xl border border-[#C7D2FE] bg-white p-5 md:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-[#DFE4F0] bg-[#EEF1F8] px-4 py-3 text-center min-w-[84px]">
              <div className="text-[11px] font-semibold text-[#4E5673]">Grade</div>
              <div className="font-display text-3xl font-bold text-[#4338CA] tabular-nums">
                {gradeInfo.grade}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <label htmlFor="scorecard-name" className="text-xs font-semibold text-[#4E5673]">
                  Student Name:
                </label>
                <input
                  id="scorecard-name"
                  type="text"
                  value={student.customization.playerName}
                  onChange={(e) => onChangeStudentName(e.target.value)}
                  className="min-h-[36px] rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1 text-sm font-bold text-[#14182B] focus:outline-none focus:border-[#4338CA]"
                />
              </div>
              <p className="text-xs text-[#4E5673]">
                {rankInfo.current.rank} · {gradeInfo.labelEn} ({overall.accuracyPct}% overall accuracy)
              </p>
            </div>
          </div>

          {resumeInfo && onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate(resumeInfo.section)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#4338CA] bg-[#EEF1F8] px-4 py-2 text-xs font-semibold text-[#4338CA] hover:bg-[#E0E7FF] cursor-pointer self-start md:self-center"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{resumeInfo.titleEn}</span>
            </button>
          )}
        </div>

        {/* Live Score Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
            <div className="text-xs text-[#4E5673]">Total Score</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#4338CA]">
              {student.xp} pts
            </div>
            <p className="mt-0.5 text-[11px] text-[#059669] font-semibold">
              +{todayPts} pts today ({todayCorrect}/{todayAttempts} correct)
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
            <div className="text-xs text-[#4E5673]">Best Daily Test</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#059669]">
              {student.scoreBoard?.bestDailyTestScore || 0} pts
            </div>
            <p className="mt-0.5 text-[11px] text-[#4E5673]">
              {student.dailyHistory.length} tests finished
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
            <div className="text-xs text-[#4E5673]">Best Arena Round</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#14182B]">
              {student.scoreBoard?.bestArenaScore || 0} pts
            </div>
            <p className="mt-0.5 text-[11px] text-[#4E5673]">
              Level {student.unlockedArenaLevel} / 7 unlocked
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4">
            <div className="text-xs text-[#4E5673]">Best Streak &amp; Lessons</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#F59E0B]">
              {student.bestStreak} streak
            </div>
            <p className="mt-0.5 text-[11px] text-[#4E5673]">
              {student.completedLessonIds.length} / {totalLessons} lessons done
            </p>
          </div>
        </div>
      </section>

      {/* Zero-Loss Resume Code & Backup Center */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#14182B] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#059669]" />
              <span>Student Resume Code &amp; Progress Backup</span>
            </h2>
            <p className="text-xs text-[#4E5673] mt-0.5">
              Everything auto-saves on this device. Copy a Resume Code or download a backup file before clearing your browser or switching phones.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyResumeCode}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Resume Code</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBackupFile}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-2 text-xs font-semibold text-[#14182B] hover:border-[#4338CA] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#4338CA]" />
              <span>Download Backup File</span>
            </button>
          </div>
        </div>

        {backupNotice && (
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#065F46] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
            <span>{backupNotice}</span>
          </div>
        )}
        {backupError && (
          <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2.5 text-xs font-medium text-[#9F1239]">
            {backupError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={resumeCodeInput}
            onChange={(e) => setResumeCodeInput(e.target.value)}
            placeholder="Paste your saved Resume Code (SIKE1:...) here to restore scores & lessons..."
            className="flex-1 min-h-[42px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-2 text-xs font-mono text-[#14182B] focus:outline-none focus:border-[#4338CA]"
          />
          <button
            type="button"
            disabled={!resumeCodeInput.trim()}
            onClick={handleRestoreFromText}
            className="min-h-[42px] rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            Restore Resume Code
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleRestoreFromFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-white px-4 py-2 text-xs font-semibold text-[#14182B] hover:border-[#4338CA] cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-[#4338CA]" />
            <span>Restore File</span>
          </button>
        </div>
      </section>

      {/* Grammar Games High Scores Board (Games A-G) */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#14182B] flex items-center gap-2">
            <Gamepad2 className="h-4 w-4 text-[#4338CA]" />
            <span>Grammar Games High Scores</span>
          </h2>
          <span className="text-xs text-[#4E5673]">Personal best session &amp; total points</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
          {Object.entries(GAME_NAMES).map(([id, title]) => {
            const stat = student.scoreBoard?.gameHighScores?.[id];
            const accPct =
              stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            return (
              <div
                key={id}
                className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3.5 space-y-1"
              >
                <div className="text-xs font-semibold text-[#14182B]">{title}</div>
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-lg font-bold text-[#4338CA]">
                    Best: {stat?.bestSession || 0} pts
                  </span>
                  <span className="text-[11px] font-mono text-[#059669]">
                    {stat?.attempts ? `${accPct}% acc` : 'Not played'}
                  </span>
                </div>
                <div className="text-[11px] text-[#4E5673]">
                  Total earned: {stat?.totalScore || 0} pts ({stat?.correct || 0}/{stat?.attempts || 0})
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Translation Track Breakdown & Rank Roadmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#14182B]">
            Two-Way Translation Score Breakdown
          </h2>
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5">
              <div className="text-xs text-[#4E5673]">Sindhi → English (70%)</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#059669]">
                {student.sdToEnStats.attempts > 0 ? `${sdPct}%` : '—'}
              </div>
              <p className="text-[11px] text-[#4E5673]">
                {student.sdToEnStats.correct} / {student.sdToEnStats.attempts} passed
              </p>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5">
              <div className="text-xs text-[#4E5673]">English → Sindhi (30%)</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#F59E0B]">
                {student.enToSdStats.attempts > 0 ? `${enPct}%` : '—'}
              </div>
              <p className="text-[11px] text-[#4E5673]">
                {student.enToSdStats.correct} / {student.enToSdStats.attempts} passed
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#14182B] flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#4338CA]" />
            <span>Learner Ranks</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {RANK_LEVELS.map((r) => {
              const reached = student.xp >= r.minXp;
              return (
                <div
                  key={r.rank}
                  className={`rounded-xl border p-2.5 ${
                    reached ? 'border-[#4338CA] bg-[#EEF1F8]/60' : 'border-[#DFE4F0] bg-[#F8F9FC]'
                  }`}
                >
                  <div className="text-[11px] font-mono text-[#4E5673] tabular-nums">
                    Rank {r.levelNum} · {r.minXp}+ pts
                  </div>
                  <div className="mt-0.5 font-display text-xs font-bold text-[#14182B]">{r.rank}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Strongest vs Revision Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-2.5">
          <h2 className="font-display text-base font-bold text-[#059669]">Strongest Grammar Topics</h2>
          {strongestTopics.length === 0 ? (
            <p className="text-sm text-[#4E5673]">Complete lessons or challenges to see your top strengths.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {strongestTopics.map((t) => (
                <li key={t.topic} className="flex items-center justify-between border-b border-[#EEF1F8] pb-1.5">
                  <span className="font-medium text-[#14182B]">{t.topic}</span>
                  <span className="font-mono text-xs font-bold text-[#059669] tabular-nums">
                    {t.pct}% ({t.correct}/{t.attempts})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-2.5">
          <h2 className="font-display text-base font-bold text-[#F43F5E]">Topics Needing Revision</h2>
          {reviseTopics.length === 0 ? (
            <p className="text-sm text-[#4E5673]">No weak topics flagged right now.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {reviseTopics.map((t) => (
                <li key={t.topic} className="flex items-center justify-between border-b border-[#EEF1F8] pb-1.5">
                  <span className="font-medium text-[#14182B]">{t.topic}</span>
                  <span className="font-mono text-xs font-bold text-[#F43F5E] tabular-nums">
                    {t.pct}% ({t.correct}/{t.attempts})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Scored Sessions & Daily Practice History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#14182B] flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#F59E0B]" />
            <span>Recent Scored Sessions</span>
          </h2>
          {(student.scoreBoard?.recentSessions || []).length === 0 && student.dailyHistory.length === 0 ? (
            <p className="text-sm text-[#4E5673]">
              Complete any Arena round, Lesson quiz, or Daily Test to build your scored session log.
            </p>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {(student.scoreBoard?.recentSessions || []).map((ses) => (
                <div
                  key={ses.id}
                  className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#14182B]">{ses.label}</div>
                    <div className="text-[#4E5673] tabular-nums">
                      {ses.dateISO} · {ses.correct}/{ses.total} correct
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#4338CA] tabular-nums">
                    +{ses.score} pts
                  </span>
                </div>
              ))}
              {student.dailyHistory.slice(0, 6).map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#14182B]">Daily Test · {d.topicFocus}</div>
                    <div className="text-[#4E5673] tabular-nums">
                      {d.dateISO} · {d.correctCount} correct · {d.partialCount} partial · {d.incorrectCount} incorrect
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#059669] tabular-nums">
                    +{d.pointsEarned} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DFE4F0] bg-[#F8F9FC] p-5 space-y-2">
          <h2 className="font-display text-base font-bold text-[#14182B] flex items-center gap-2">
            <Award className="h-4 w-4 text-[#4338CA]" />
            <span>Teacher Settings: 70/30 Rounding Rule</span>
          </h2>
          <p className="text-xs text-[#4E5673] leading-relaxed">
            For any test length <strong>N</strong>, Sindhi→English questions are calculated as{' '}
            <code className="font-mono">Math.round(N × 0.70)</code> and English→Sindhi questions are{' '}
            <code className="font-mono">N − sdToEn</code>.
          </p>
          <ul className="text-xs text-[#14182B] space-y-1 pt-1 font-mono tabular-nums">
            <li>· 10 Qs → {get7030Distribution(10).sdToEnCount} SD→EN / {get7030Distribution(10).enToSdCount} EN→SD (exact 70/30)</li>
            <li>· 5 Qs → {get7030Distribution(5).sdToEnCount} SD→EN / {get7030Distribution(5).enToSdCount} EN→SD</li>
            <li>· 15 Qs → {get7030Distribution(15).sdToEnCount} SD→EN / {get7030Distribution(15).enToSdCount} EN→SD</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
