import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  CalendarCheck,
  FileWarning,
  Gamepad2,
  Image as ImageIcon,
  Languages,
  MousePointerClick,
  Shuffle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ALL_GRAMMAR_MODULES } from '../../data/curriculumModulesPartB';
import { getRankInfo } from '../../store/useStudentStore';
import { NavSection, StudentState } from '../../types/grammar';
import { tUi, UILanguageMode } from '../../utils/uiLanguage';
import { TappableSentence } from '../TappableSentence';

interface DashboardViewProps {
  student: StudentState;
  uiLanguage: UILanguageMode;
  onNavigate: (section: NavSection) => void;
  onStartMixedTranslations?: () => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  student,
  uiLanguage,
  onNavigate,
  onStartMixedTranslations,
  onTapWord,
  activeToken,
}) => {
  const [coverFailed, setCoverFailed] = useState(false);
  const isSd = uiLanguage === 'sd';
  const rankInfo = getRankInfo(student.xp);
  const totalLessons = ALL_GRAMMAR_MODULES.reduce((acc, m) => acc + m.units.length, 0);
  const totalTrAttempts = student.sdToEnStats.attempts + student.enToSdStats.attempts;
  const totalTrCorrect = student.sdToEnStats.correct + student.enToSdStats.correct;
  const accuracy = totalTrAttempts > 0 ? Math.round((totalTrCorrect / totalTrAttempts) * 100) : 0;
  const openMistakes = student.mistakes.filter((m) => !m.resolved).length;

  return (
    <div className="space-y-8">
      {/* Hero Split (items-stretch for balanced 2-column presence) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          dir={isSd ? 'rtl' : 'ltr'}
          className={`lg:col-span-7 rounded-2xl border border-[#DFE4F0] bg-white p-6 md:p-8 flex flex-col justify-between ${
            isSd ? 'text-right font-sindhi' : ''
          }`}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#4E5673]">
              <span className="text-[#4338CA] font-semibold">
                {tUi('appName', uiLanguage)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{tUi('heroKicker', uiLanguage)}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl md:text-4xl font-bold tracking-tight text-[#14182B] [text-wrap:balance]">
              {tUi('heroTitle', uiLanguage)}
            </h1>

            <p className="mt-3 text-base text-[#4E5673] leading-relaxed max-w-2xl">
              {tUi('heroDesc', uiLanguage)}
            </p>
            {uiLanguage !== 'en' && uiLanguage !== 'sd' && (
              <p
                dir="rtl"
                lang="sd"
                className="mt-2 font-sindhi text-lg text-[#14182B] text-right"
              >
                انگريزي گرامر کي سادي سنڌيءَ ۾ سمجهو، جملا پاڻ ٺاهيو، ۽ راندين ذريعي پنهنجي مهارت وڌايو.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('lessons')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3730A3] active:scale-[0.98] transition cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>
                {student.completedLessonIds.length > 0
                  ? tUi('continueLessonsBtn', uiLanguage)
                  : tUi('startLessonsBtn', uiLanguage)}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('textbook')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-[#EEF1F8] px-4 py-3 text-sm font-semibold text-[#4338CA] hover:bg-[#E0E7FF] active:scale-[0.98] transition cursor-pointer"
            >
              <BookText className="h-4 w-4" />
              <span>{tUi('textbookBtn', uiLanguage)}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('arena')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-3 text-sm font-semibold text-[#14182B] hover:bg-[#EEF1F8] active:scale-[0.98] transition cursor-pointer"
            >
              <Languages className="h-4 w-4 text-[#F43F5E]" />
              <span>{tUi('arenaBtn', uiLanguage)}</span>
            </button>
          </div>
        </div>

        {/* Cover Illustration Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DFE4F0] bg-[#EEF1F8] overflow-hidden relative min-h-[240px] flex items-center justify-center">
          {!coverFailed ? (
            <img
              src="/src/assets/images/app_cover_banner_1796172370537.jpg"
              alt="Sike's Grammar bilingual classroom cover illustration"
              referrerPolicy="no-referrer"
              onError={() => setCoverFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="p-8 text-center">
              <Trophy className="h-12 w-12 text-[#F59E0B] mx-auto" />
              <p className={`mt-3 font-display text-lg font-bold text-[#14182B] ${isSd ? 'font-sindhi' : ''}`}>
                {tUi('appName', uiLanguage)}
              </p>
              <p className={`mt-1 text-sm text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
                {tUi('appSubtitle', uiLanguage)}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Android-Friendly Quick-Play Arcade Tiles */}
      <section aria-label="Quick Play Modes" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => (onStartMixedTranslations ? onStartMixedTranslations() : onNavigate('arena'))}
          dir={isSd ? 'rtl' : 'ltr'}
          className={`min-h-[82px] rounded-2xl bg-[#4338CA] text-white p-4 hover:bg-[#3730A3] active:scale-[0.98] transition flex flex-col justify-between cursor-pointer ${
            isSd ? 'text-right font-sindhi' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <Shuffle className="h-5 w-5 text-[#FDE68A]" />
            <span className="text-[11px] font-mono text-white/80">70/30</span>
          </div>
          <div className="mt-2">
            <div className="font-display text-sm md:text-base font-bold leading-snug">
              {tUi('qpMixedTitle', uiLanguage)}
            </div>
            <div className="text-[11px] text-white/80 mt-0.5">{tUi('qpMixedSub', uiLanguage)}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('daily-test')}
          dir={isSd ? 'rtl' : 'ltr'}
          className={`min-h-[82px] rounded-2xl bg-[#F43F5E] text-white p-4 hover:bg-[#E11D48] active:scale-[0.98] transition flex flex-col justify-between cursor-pointer ${
            isSd ? 'text-right font-sindhi' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <ImageIcon className="h-5 w-5 text-white" />
            <span className="text-[11px] font-mono text-white/85">PNG</span>
          </div>
          <div className="mt-2">
            <div className="font-display text-sm md:text-base font-bold leading-snug">
              {tUi('qpDailyTitle', uiLanguage)}
            </div>
            <div className="text-[11px] text-white/85 mt-0.5">{tUi('qpDailySub', uiLanguage)}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('word-helper')}
          dir={isSd ? 'rtl' : 'ltr'}
          className={`min-h-[82px] rounded-2xl bg-[#059669] text-white p-4 hover:bg-[#047857] active:scale-[0.98] transition flex flex-col justify-between cursor-pointer ${
            isSd ? 'text-right font-sindhi' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <BookOpen className="h-5 w-5 text-white" />
            <span className="text-[11px] font-mono text-white/85">OFFLINE</span>
          </div>
          <div className="mt-2">
            <div className="font-display text-sm md:text-base font-bold leading-snug">
              {tUi('qpReaderTitle', uiLanguage)}
            </div>
            <div className="text-[11px] text-white/85 mt-0.5">{tUi('qpReaderSub', uiLanguage)}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('games')}
          dir={isSd ? 'rtl' : 'ltr'}
          className={`min-h-[82px] rounded-2xl bg-[#F59E0B] text-[#14182B] p-4 hover:bg-[#D97706] active:scale-[0.98] transition flex flex-col justify-between cursor-pointer ${
            isSd ? 'text-right font-sindhi' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <Gamepad2 className="h-5 w-5 text-[#14182B]" />
            <span className="text-[11px] font-mono font-bold text-[#14182B]/80">7 GAMES</span>
          </div>
          <div className="mt-2">
            <div className="font-display text-sm md:text-base font-bold leading-snug">
              {tUi('qpGamesTitle', uiLanguage)}
            </div>
            <div className="text-[11px] text-[#14182B]/80 mt-0.5">{tUi('qpGamesSub', uiLanguage)}</div>
          </div>
        </button>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-4 md:p-5">
          <div className={`text-xs font-medium text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('kpiRank', uiLanguage)}
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#F59E0B] shrink-0" />
            <span className="font-display text-lg font-bold text-[#14182B] truncate">
              {rankInfo.current.rank}
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[#EEF1F8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all"
              style={{ width: `${rankInfo.progressPct}%` }}
            />
          </div>
          <div className="mt-1.5 text-xs text-[#4E5673] tabular-nums">
            {rankInfo.next
              ? `${rankInfo.next.minXp - student.xp} ${tUi('pointsUnit', uiLanguage)} → ${rankInfo.next.rank}`
              : isSd
              ? 'مٿيون درجو حاصل'
              : 'Top Rank Reached'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-4 md:p-5">
          <div className={`text-xs font-medium text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('kpiPoints', uiLanguage)}
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#4338CA] tabular-nums">
            {student.xp} {tUi('pointsUnit', uiLanguage)}
          </div>
          <p className={`mt-1 text-xs text-[#4E5673] tabular-nums ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('streakLabel', uiLanguage)}: <strong className="text-[#F43F5E]">{student.streak}</strong> · {isSd ? 'بهترين:' : 'Best:'} {student.bestStreak}
          </p>
          <p className={`mt-1 text-xs text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {isSd ? '۵ صحيح جوابن تي +۲۰ بونس' : '5 in a row earns +20 bonus'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-4 md:p-5">
          <div className={`text-xs font-medium text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('kpiLessons', uiLanguage)}
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#14182B] tabular-nums">
            {student.completedLessonIds.length} / {totalLessons}
          </div>
          <p className={`mt-1 text-xs text-[#4E5673] tabular-nums ${isSd ? 'font-sindhi' : ''}`}>
            {isSd ? 'مڪمل ماڊيول:' : 'Modules passed:'} {student.passedModuleIds.length} / {ALL_GRAMMAR_MODULES.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-4 md:p-5">
          <div className={`text-xs font-medium text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('kpiAccuracy', uiLanguage)}
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#059669] tabular-nums">
            {totalTrAttempts > 0 ? `${accuracy}%` : '—'}
          </div>
          <p className={`mt-1 text-xs text-[#4E5673] tabular-nums ${isSd ? 'font-sindhi' : ''}`}>
            {isSd ? `ليول ${student.unlockedArenaLevel} / 7 کليل` : `Arena Level ${student.unlockedArenaLevel} of 7 unlocked`}
          </p>
        </div>
      </section>

      {/* Interactive Word Helper Try-It Card */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className={`flex items-center gap-2 text-xs font-semibold text-[#4338CA] ${isSd ? 'font-sindhi' : ''}`}>
              <MousePointerClick className="h-4 w-4" />
              <span>{tUi('tryWordHelper', uiLanguage)}</span>
            </div>
            <div className="text-xl md:text-2xl font-semibold text-[#14182B]">
              <TappableSentence
                text="Ali was riding a bicycle."
                lang="en"
                onTapWord={onTapWord}
                activeToken={activeToken}
              />
            </div>
            <div className="pt-1">
              <TappableSentence
                text="علي سائيڪل هلائي رهيو هو."
                lang="sd"
                onTapWord={onTapWord}
                activeToken={activeToken}
                className="text-lg text-[#4E5673]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('word-helper')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] transition shrink-0 cursor-pointer ${
              isSd ? 'font-sindhi' : ''
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#F59E0B]" />
            <span>{tUi('openWordHelperLab', uiLanguage)}</span>
          </button>
        </div>
      </section>

      {/* Core Game & Study Modes */}
      <section>
        <div className="flex items-baseline justify-between gap-4 mb-4 flex-wrap">
          <h2 className={`font-display text-xl font-bold text-[#14182B] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('practiceToolsTitle', uiLanguage)}
          </h2>
          <span className={`text-xs text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('offlineReadyNote', uiLanguage)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('games')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-5 hover:border-[#4338CA] transition cursor-pointer ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between">
              <Gamepad2 className="h-6 w-6 text-[#4338CA]" />
              <span className="text-xs font-medium text-[#4E5673]">
                {isSd ? '۷ چيلينج' : '7 Challenges'}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-[#14182B]">
              {tUi('cardGamesTitle', uiLanguage)}
            </h3>
            <p className="mt-1 text-sm text-[#4E5673]">{tUi('cardGamesDesc', uiLanguage)}</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('daily-test')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-5 hover:border-[#F43F5E] transition cursor-pointer ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between">
              <CalendarCheck className="h-6 w-6 text-[#F43F5E]" />
              <span className="text-xs font-medium text-[#4E5673]">
                {isSd ? '۷۰/۳۰ ٽيسٽ' : 'Configurable 70/30'}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-[#14182B]">
              {tUi('cardDailyTitle', uiLanguage)}
            </h3>
            <p className="mt-1 text-sm text-[#4E5673]">{tUi('cardDailyDesc', uiLanguage)}</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mistakes')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-5 hover:border-[#F59E0B] transition cursor-pointer ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between">
              <FileWarning className="h-6 w-6 text-[#F59E0B]" />
              <span className="text-xs font-medium text-[#4E5673] tabular-nums">
                {openMistakes} {isSd ? 'دهرائڻ لاءِ' : 'to revise'}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-[#14182B]">
              {tUi('cardMistakesTitle', uiLanguage)}
            </h3>
            <p className="mt-1 text-sm text-[#4E5673]">{tUi('cardMistakesDesc', uiLanguage)}</p>
          </button>
        </div>
      </section>
    </div>
  );
};
