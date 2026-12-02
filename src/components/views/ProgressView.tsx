import React, { useState } from 'react';
import { Award, RotateCcw, TrendingUp } from 'lucide-react';
import { ALL_GRAMMAR_MODULES } from '../../data/curriculumModulesPartB';
import { getRankInfo, RANK_LEVELS } from '../../store/useStudentStore';
import { StudentState } from '../../types/grammar';
import { get7030Distribution } from '../../utils/translationEvaluator';

interface ProgressViewProps {
  student: StudentState;
  onResetProgress: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  student,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const rankInfo = getRankInfo(student.xp);
  const totalLessons = ALL_GRAMMAR_MODULES.reduce((acc, m) => acc + m.units.length, 0);

  const sdPct =
    student.sdToEnStats.attempts > 0
      ? Math.round((student.sdToEnStats.correct / student.sdToEnStats.attempts) * 100)
      : 0;
  const enPct =
    student.enToSdStats.attempts > 0
      ? Math.round((student.enToSdStats.correct / student.enToSdStats.attempts) * 100)
      : 0;

  const totalTrAttempts = student.sdToEnStats.attempts + student.enToSdStats.attempts;
  const totalTrCorrect = student.sdToEnStats.correct + student.enToSdStats.correct;
  const overallAcc = totalTrAttempts > 0 ? Math.round((totalTrCorrect / totalTrAttempts) * 100) : 0;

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
            Student Progress &amp; Teacher Overview
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">
            Offline single-student progress tracker across lessons, 70/30 translation, and daily practice.
          </p>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E5673] hover:text-[#F43F5E] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Classroom Progress</span>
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

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5">
          <div className="text-xs text-[#4E5673]">Rank &amp; Level</div>
          <div className="mt-1 font-display text-lg font-bold text-[#4338CA] flex items-center gap-1.5">
            <Award className="h-5 w-5 text-[#F59E0B]" />
            <span>{rankInfo.current.rank}</span>
          </div>
          <p className="mt-1 text-xs text-[#4E5673] tabular-nums">
            Total Points: {student.xp} pts
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5">
          <div className="text-xs text-[#4E5673]">Lessons Completed</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#14182B] tabular-nums">
            {student.completedLessonIds.length} / {totalLessons}
          </div>
          <p className="mt-1 text-xs text-[#4E5673] tabular-nums">
            Arena Level Unlocked: {student.unlockedArenaLevel} / 7
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5">
          <div className="text-xs text-[#4E5673]">Sindhi → English (70%)</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#059669] tabular-nums">
            {student.sdToEnStats.attempts > 0 ? `${sdPct}%` : '—'}
          </div>
          <p className="mt-1 text-xs text-[#4E5673] tabular-nums">
            {student.sdToEnStats.correct} / {student.sdToEnStats.attempts} passed
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5">
          <div className="text-xs text-[#4E5673]">English → Sindhi (30%)</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#F59E0B] tabular-nums">
            {student.enToSdStats.attempts > 0 ? `${enPct}%` : '—'}
          </div>
          <p className="mt-1 text-xs text-[#4E5673] tabular-nums">
            {student.enToSdStats.correct} / {student.enToSdStats.attempts} passed · Overall {overallAcc}%
          </p>
        </div>
      </div>

      {/* Rank Roadmap */}
      <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#14182B] flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#4338CA]" />
          <span>Learner Ranks</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {RANK_LEVELS.map((r) => {
            const reached = student.xp >= r.minXp;
            return (
              <div
                key={r.rank}
                className={`rounded-xl border p-3 ${
                  reached ? 'border-[#4338CA] bg-[#EEF1F8]/60' : 'border-[#DFE4F0] bg-[#F8F9FC]'
                }`}
              >
                <div className="text-xs font-mono text-[#4E5673] tabular-nums">
                  Rank {r.levelNum} · {r.minXp}+ pts
                </div>
                <div className="mt-1 font-display text-sm font-bold text-[#14182B]">{r.rank}</div>
              </div>
            );
          })}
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

      {/* Daily Practice History & Teacher Rounding Rule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#14182B]">Daily Practice History</h2>
          {student.dailyHistory.length === 0 ? (
            <p className="text-sm text-[#4E5673]">No daily tests recorded yet. Start one from the Daily Test tab.</p>
          ) : (
            <div className="space-y-2">
              {student.dailyHistory.slice(0, 6).map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#14182B]">{d.topicFocus}</div>
                    <div className="text-[#4E5673] tabular-nums">
                      {d.dateISO} · {d.correctCount} correct · {d.partialCount} partial · {d.incorrectCount} incorrect
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#4338CA] tabular-nums">+{d.pointsEarned} pts</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DFE4F0] bg-[#F8F9FC] p-5 space-y-2">
          <h2 className="font-display text-base font-bold text-[#14182B]">
            Teacher Settings: 70/30 Rounding Rule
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
