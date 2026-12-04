import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookText,
  CalendarCheck,
  FileWarning,
  Gamepad2,
  Languages,
  MousePointerClick,
  Play,
  RotateCw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALL_GRAMMAR_MODULES } from '../../data/curriculumModulesPartB';
import {
  CURATED_BILINGUAL_SENTENCES,
  MASSIVE_SENTENCE_BANK,
} from '../../data/massiveSentenceBank';
import { getRankInfo } from '../../store/useStudentStore';
import { NavSection, StudentState } from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';
import { computeStudentGrade, getResumeSummary } from '../../utils/resumeBackup';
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
  const [sampleIdx, setSampleIdx] = useState(0);
  const isSd = uiLanguage === 'sd';
  const rankInfo = getRankInfo(student.xp);
  const totalLessons = ALL_GRAMMAR_MODULES.reduce((acc, m) => acc + m.units.length, 0);
  const totalTrAttempts = student.sdToEnStats.attempts + student.enToSdStats.attempts;
  const totalTrCorrect = student.sdToEnStats.correct + student.enToSdStats.correct;
  const accuracy = totalTrAttempts > 0 ? Math.round((totalTrCorrect / totalTrAttempts) * 100) : 0;
  const openMistakes = student.mistakes.filter((m) => !m.resolved).length;
  const speechAvailable = isSpeechSupported();

  const featuredSentence =
    CURATED_BILINGUAL_SENTENCES[sampleIdx % CURATED_BILINGUAL_SENTENCES.length];
  const resumeInfo = getResumeSummary(student);
  const gradeInfo = computeStudentGrade(student);
  const todayPoints =
    student.scoreBoard?.todayDate === new Date().toISOString().slice(0, 10)
      ? student.scoreBoard.todayPoints
      : 0;

  return (
    <div className="space-y-7">
      {/* Calm, Clear Hero Section */}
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
              <span className="tabular-nums">
                {MASSIVE_SENTENCE_BANK.length.toLocaleString()}+ {isSd ? 'جملا' : 'Sentences'}
              </span>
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
                انگريزي گرامر، ۳,۷۰۰+ جملا، ۽ لفظ به لفظ سنڌي معنيٰ هاڻي سڀ هڪ هنڌ موجود آهن.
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
              onClick={() => onNavigate('studio')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#C7D2FE] bg-[#EEF1F8] px-4 py-3 text-sm font-semibold text-[#4338CA] hover:bg-[#E0E7FF] active:scale-[0.98] transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isSd ? 'سگنيفائي چيٽ ۽ مترجم' : 'Signify Chat & Translator'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('word-helper')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-white px-4 py-3 text-sm font-semibold text-[#14182B] hover:bg-[#F8F9FC] active:scale-[0.98] transition cursor-pointer"
            >
              <MousePointerClick className="h-4 w-4 text-[#4338CA]" />
              <span>{tUi('qpReaderTitle', uiLanguage)}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('arena')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-white px-4 py-3 text-sm font-semibold text-[#14182B] hover:bg-[#F8F9FC] active:scale-[0.98] transition cursor-pointer"
            >
              <Languages className="h-4 w-4 text-[#4338CA]" />
              <span>{tUi('arenaBtn', uiLanguage)}</span>
            </button>
          </div>
        </div>

        {/* Cover Illustration Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DFE4F0] bg-[#EEF1F8] overflow-hidden relative min-h-[220px] flex items-center justify-center">
          {!coverFailed ? (
            <img
              src="/src/assets/images/app_cover_banner_1796172370537.jpg"
              alt="Sike's Grammar bilingual classroom cover illustration"
              referrerPolicy="no-referrer"
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover"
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

      {/* Clean 4-Column KPI Strip */}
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
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#EEF1F8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4338CA] transition-all"
              style={{ width: `${rankInfo.progressPct}%` }}
            />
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
            {tUi('streakLabel', uiLanguage)}: <strong className="text-[#14182B]">{student.streak}</strong> · {isSd ? 'بهترين:' : 'Best:'} {student.bestStreak}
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

      {/* Instant Resume + Student Scoreboard Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div
          dir={isSd ? 'rtl' : 'ltr'}
          className={`lg:col-span-7 rounded-2xl border border-[#C7D2FE] bg-white p-5 flex flex-col justify-between gap-4 ${
            isSd ? 'text-right font-sindhi' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  {isSd
                    ? 'آٽو-ريزيوم سسٽم فعال · توهان جي محنت محفوظ آهي'
                    : 'Auto-Resume Active · Progress Saved Automatically'}
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#14182B]">
                {resumeInfo
                  ? isSd
                    ? resumeInfo.titleSd
                    : resumeInfo.titleEn
                  : isSd
                    ? 'سڀ سبق ۽ اسڪور محفوظ آهن'
                    : 'Ready to Resume Your Grammar Journey'}
              </h2>
              <p className="text-xs text-[#4E5673]">
                {resumeInfo
                  ? isSd
                    ? resumeInfo.detailSd
                    : resumeInfo.detailEn
                  : isSd
                    ? 'سبق، ٽيسٽ يا گيم شروع ڪريو — بند ڪرڻ يا ريفريش کان پوءِ به اتان ئي جاري رهندو.'
                    : 'Start any lesson, daily test, arena round, or game — you can pick up from the exact question anytime.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {resumeInfo && (
              <button
                type="button"
                onClick={() => onNavigate(resumeInfo.section)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isSd ? 'جتي ڇڏيو هو اتان جاري رکو' : 'Resume Where I Left Off'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2 text-xs font-semibold text-[#14182B] hover:border-[#4338CA] hover:text-[#4338CA] cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#4338CA]" />
              <span>{isSd ? 'ريزيوم ڪوڊ / بيڪ اپ' : 'Save / Restore Resume Code'}</span>
            </button>
          </div>
        </div>

        {/* Student Live Scoreboard Card */}
        <div
          dir={isSd ? 'rtl' : 'ltr'}
          className={`lg:col-span-5 rounded-2xl border border-[#DFE4F0] bg-white p-5 flex flex-col justify-between gap-4 ${
            isSd ? 'text-right font-sindhi' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#4E5673]">
                {isSd ? 'شاگرد جو اسڪور ڪارڊ' : 'Student Scoreboard'} · {student.customization.playerName}
              </div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-bold text-[#4338CA] tabular-nums">
                  {student.xp} {tUi('pointsUnit', uiLanguage)}
                </span>
                <span className="text-xs font-semibold text-[#059669] tabular-nums">
                  +{todayPoints} {isSd ? 'اڄ' : 'today'}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-center shrink-0">
              <div className="text-[10px] font-semibold text-[#4E5673]">
                {isSd ? 'گريڊ' : 'Grade'}
              </div>
              <div className="font-display text-lg font-bold text-[#4338CA] tabular-nums">
                {gradeInfo.grade}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
            <div className="rounded-xl bg-[#F8F9FC] border border-[#EEF1F8] p-2.5">
              <div className="text-[#4E5673]">{isSd ? 'بهترين ٽيسٽ' : 'Best Test'}</div>
              <div className="mt-0.5 font-bold text-[#14182B]">
                {student.scoreBoard?.bestDailyTestScore || 0} pts
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#EEF1F8] p-2.5">
              <div className="text-[#4E5673]">{isSd ? 'بهترين ميدان' : 'Best Arena'}</div>
              <div className="mt-0.5 font-bold text-[#14182B]">
                {student.scoreBoard?.bestArenaScore || 0} pts
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FC] border border-[#EEF1F8] p-2.5">
              <div className="text-[#4E5673]">{isSd ? 'سڀ کان سٺي اسٽريڪ' : 'Best Streak'}</div>
              <div className="mt-0.5 font-bold text-[#F59E0B]">
                {student.bestStreak}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4338CA] hover:underline self-start cursor-pointer"
          >
            <Award className="h-3.5 w-3.5" />
            <span>{isSd ? 'مڪمل اسڪور بورڊ ۽ سرٽيفڪيٽ ڏسو' : 'Open Full Scoreboard & Scorecard PNG'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Interactive Sentence Practice with Inline Word Meanings */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className={`flex items-center gap-2 text-xs font-semibold text-[#4338CA] ${isSd ? 'font-sindhi' : ''}`}>
            <MousePointerClick className="h-4 w-4" />
            <span>{tUi('tryWordHelper', uiLanguage)}</span>
            <span className="text-[#4E5673]">·</span>
            <span className="text-[#4E5673]">{featuredSentence.topic}</span>
          </div>

          <div className="flex items-center gap-2">
            {speechAvailable && (
              <button
                type="button"
                onClick={() => speakWordOffline(featuredSentence.en, 0.85)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{isSd ? 'ٻڌو' : 'Listen'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSampleIdx((i) => i + 1)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5 text-[#4338CA]" />
              <span>{isSd ? 'ٻيو جملو' : 'Next Sentence'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('word-helper')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
            >
              <span>{isSd ? 'سڀ ۳,۷۰۰+ جملا' : 'All 3,700+ Sentences'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-3">
          <TappableSentence
            text={featuredSentence.en}
            lang="en"
            onTapWord={onTapWord}
            activeToken={activeToken}
            className="text-lg md:text-xl font-semibold text-[#14182B]"
          />
          <div className="pt-2.5 border-t border-[#DFE4F0]">
            <TappableSentence
              text={featuredSentence.sd}
              lang="sd"
              onTapWord={onTapWord}
              activeToken={activeToken}
              className="text-lg text-[#4E5673]"
            />
          </div>
        </div>
      </section>

      {/* Calm Quick Shortcuts Grid */}
      <section>
        <div className="flex items-baseline justify-between gap-4 mb-3 flex-wrap">
          <h2 className={`font-display text-lg font-bold text-[#14182B] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('practiceToolsTitle', uiLanguage)}
          </h2>
          <span className={`text-xs text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
            {tUi('offlineReadyNote', uiLanguage)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-4 hover:border-[#4338CA] transition cursor-pointer flex flex-col justify-between gap-2 ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#4E5673]">
              <Sparkles className="h-5 w-5 text-[#4338CA]" />
              <span className="font-mono tabular-nums">
                {student.learnedSentences.length +
                  student.learnedQuizzes.length +
                  (student.learnedTranslations?.length || 0)}{' '}
                SAVED
              </span>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#14182B]">
                {isSd ? 'سگنيفائي اي آءِ' : 'Signify AI'}
              </div>
              <div className="text-xs text-[#4E5673] mt-0.5">
                {isSd ? 'چيٽ، ترجمو ۽ آف لائين اضافو' : 'Chat, translate & save offline'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => (onStartMixedTranslations ? onStartMixedTranslations() : onNavigate('arena'))}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-4 hover:border-[#4338CA] transition cursor-pointer flex flex-col justify-between gap-2 ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#4E5673]">
              <Shuffle className="h-5 w-5 text-[#4338CA]" />
              <span className="font-mono">70/30</span>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#14182B]">
                {tUi('qpMixedTitle', uiLanguage)}
              </div>
              <div className="text-xs text-[#4E5673] mt-0.5">{tUi('qpMixedSub', uiLanguage)}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('textbook')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-4 hover:border-[#4338CA] transition cursor-pointer flex flex-col justify-between gap-2 ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#4E5673]">
              <BookText className="h-5 w-5 text-[#059669]" />
              <span className="font-mono">TTS</span>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#14182B]">
                {tUi('textbookBtn', uiLanguage)}
              </div>
              <div className="text-xs text-[#4E5673] mt-0.5">
                {isSd ? 'سبق پيسٽ ڪريو ۽ ترجمو ڏسو' : 'Paste passage & hear audio'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('games')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-4 hover:border-[#4338CA] transition cursor-pointer flex flex-col justify-between gap-2 ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#4E5673]">
              <Gamepad2 className="h-5 w-5 text-[#4338CA]" />
              <span className="font-mono">7 GAMES</span>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#14182B]">
                {tUi('cardGamesTitle', uiLanguage)}
              </div>
              <div className="text-xs text-[#4E5673] mt-0.5">{tUi('qpGamesSub', uiLanguage)}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('daily-test')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-4 hover:border-[#4338CA] transition cursor-pointer flex flex-col justify-between gap-2 ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#4E5673]">
              <CalendarCheck className="h-5 w-5 text-[#F43F5E]" />
              <span className="font-mono">PNG</span>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#14182B]">
                {tUi('qpDailyTitle', uiLanguage)}
              </div>
              <div className="text-xs text-[#4E5673] mt-0.5">{tUi('qpDailySub', uiLanguage)}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mistakes')}
            dir={isSd ? 'rtl' : 'ltr'}
            className={`rounded-2xl border border-[#DFE4F0] bg-white p-4 hover:border-[#4338CA] transition cursor-pointer flex flex-col justify-between gap-2 ${
              isSd ? 'text-right font-sindhi' : 'text-left'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#4E5673]">
              <FileWarning className="h-5 w-5 text-[#F59E0B]" />
              <span className="font-mono tabular-nums">{openMistakes}</span>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#14182B]">
                {tUi('cardMistakesTitle', uiLanguage)}
              </div>
              <div className="text-xs text-[#4E5673] mt-0.5">
                {isSd ? `${openMistakes} غلطيون دهرايو` : `${openMistakes} items to revise`}
              </div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
