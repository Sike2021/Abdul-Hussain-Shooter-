import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { FloatingSignifyDrawer } from './components/FloatingSignifyDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MeaningsDisplayProvider } from './components/TappableSentence';
import { WordHelperDrawer } from './components/WordHelperDrawer';
import { AboutView } from './components/views/AboutView';
import { DailyTestView } from './components/views/DailyTestView';
import { DashboardView } from './components/views/DashboardView';
import { GamesView } from './components/views/GamesView';
import { LessonsView } from './components/views/LessonsView';
import { MistakeNotebookView } from './components/views/MistakeNotebookView';
import { ProgressView } from './components/views/ProgressView';
import { StudyStudioView } from './components/views/StudyStudioView';
import { TextbookLessonView } from './components/views/TextbookLessonView';
import { TranslationArenaView } from './components/views/TranslationArenaView';
import { WordBankView } from './components/views/WordBankView';
import { WordHelperView } from './components/views/WordHelperView';
import { getRankInfo, useStudentStore } from './store/useStudentStore';
import { ActiveWordSelection, NavSection } from './types/grammar';
import { lookupWordInContext } from './utils/wordHelperLookup';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [arenaMixedMode, setArenaMixedMode] = useState<boolean>(false);
  const [wordSelection, setWordSelection] = useState<ActiveWordSelection | null>(null);

  const {
    state,
    streakBonusNotice,
    awardActivity,
    completeLesson,
    addToWordBank,
    toggleWordLearned,
    removeWord,
    recordMistake,
    resolveMistake,
    recordDailyTest,
    setPlayerName,
    saveTextbookLesson,
    deleteTextbookLesson,
    setUiLanguage,
    toggleInlineMeanings,
    saveCustomWordMeaning,
    captureOnlineLearnings,
    appendTutorExchange,
    clearTutorHistory,
    deleteLearnedSentence,
    deleteLearnedQuiz,
    saveLearnedTranslation,
    deleteLearnedTranslation,
    importOfflineDataPack,
    resetProgress,
  } = useStudentStore();

  const rankInfo = getRankInfo(state.xp);
  const openMistakeCount = state.mistakes.filter((m) => !m.resolved).length;

  const handleTapWord = (word: string, sentence: string, lang: 'en' | 'sd') => {
    setWordSelection((prev) => {
      if (
        prev &&
        prev.token.toLowerCase() === word.toLowerCase() &&
        prev.sentence === sentence
      ) {
        const nextStage = prev.stage < 4 ? ((prev.stage + 1) as 1 | 2 | 3 | 4) : 4;
        return { ...prev, stage: nextStage };
      }

      const { entry, phraseEntry } = lookupWordInContext(word, sentence, state.customDictionary);
      return {
        token: word,
        sentence,
        sentenceLang: lang,
        phraseMatch: phraseEntry?.word,
        stage: 1,
        entry,
        phraseEntry,
      };
    });
  };

  const handleSaveCustomMeaning = (word: string, sindhiMeaning: string, pos?: string) => {
    saveCustomWordMeaning(word, sindhiMeaning, pos);
    const updatedDict = {
      ...state.customDictionary,
      [word.trim().toLowerCase()]: {
        sd: sindhiMeaning.trim(),
        pos: pos?.trim() || 'Custom Word',
      },
    };
    setWordSelection((prev) => {
      if (!prev) return null;
      const { entry, phraseEntry } = lookupWordInContext(prev.token, prev.sentence, updatedDict);
      return {
        ...prev,
        entry,
        phraseEntry,
      };
    });
  };

  return (
    <MeaningsDisplayProvider
      showMeanings={state.showInlineMeanings}
      customDictionary={state.customDictionary}
    >
      <AppShell
        activeSection={activeSection}
        onNavigate={(sec) => {
          if (sec === 'arena') setArenaMixedMode(false);
          setActiveSection(sec);
        }}
        xp={state.xp}
        rankTitle={rankInfo.current.rank}
        streak={state.streak}
        mistakeCount={openMistakeCount}
        uiLanguage={state.uiLanguage}
        onChangeUiLanguage={setUiLanguage}
        showInlineMeanings={state.showInlineMeanings}
        onToggleInlineMeanings={toggleInlineMeanings}
      >
        {activeSection === 'dashboard' && (
          <DashboardView
            student={state}
            uiLanguage={state.uiLanguage}
            onNavigate={(sec) => {
              if (sec === 'arena') setArenaMixedMode(false);
              setActiveSection(sec);
            }}
            onStartMixedTranslations={() => {
              setArenaMixedMode(true);
              setActiveSection('arena');
            }}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'studio' && (
          <StudyStudioView
            student={state}
            uiLanguage={state.uiLanguage}
            onAward={awardActivity}
            onRecordMistake={recordMistake}
            onCaptureLearnings={captureOnlineLearnings}
            onAppendTutorExchange={appendTutorExchange}
            onClearTutorHistory={clearTutorHistory}
            onDeleteLearnedSentence={deleteLearnedSentence}
            onDeleteLearnedQuiz={deleteLearnedQuiz}
            onSaveLearnedTranslation={saveLearnedTranslation}
            onDeleteLearnedTranslation={deleteLearnedTranslation}
            onSaveCustomWord={saveCustomWordMeaning}
            onAddToWordBank={addToWordBank}
            onImportOfflinePack={importOfflineDataPack}
            onNavigate={setActiveSection}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'lessons' && (
          <LessonsView
            student={state}
            onCompleteLesson={completeLesson}
            onAward={awardActivity}
            onRecordMistake={recordMistake}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'textbook' && (
          <TextbookLessonView
            savedLessons={state.savedTextbookLessons}
            customDictionary={state.customDictionary}
            uiLanguage={state.uiLanguage}
            onSaveLesson={saveTextbookLesson}
            onDeleteLesson={deleteTextbookLesson}
            onAward={awardActivity}
            onRecordMistake={recordMistake}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'word-helper' && (
          <WordHelperView
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
            customDictionary={state.customDictionary}
            learnedSentences={state.learnedSentences}
            uiLanguage={state.uiLanguage}
          />
        )}

        {activeSection === 'arena' && (
          <TranslationArenaView
            student={state}
            onAward={awardActivity}
            onRecordMistake={recordMistake}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
            initialMixedMode={arenaMixedMode}
          />
        )}

        {activeSection === 'games' && (
          <GamesView
            onAward={awardActivity}
            onRecordMistake={recordMistake}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'word-bank' && (
          <WordBankView
            words={state.wordBank}
            customDictionary={state.customDictionary}
            onAddWord={addToWordBank}
            onToggleLearned={toggleWordLearned}
            onRemoveWord={removeWord}
            onAward={awardActivity}
          />
        )}

        {activeSection === 'mistakes' && (
          <MistakeNotebookView
            mistakes={state.mistakes}
            onResolveMistake={resolveMistake}
            onAward={awardActivity}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'daily-test' && (
          <DailyTestView
            studentName={state.customization.playerName}
            onChangeStudentName={setPlayerName}
            learnedSentences={state.learnedSentences}
            learnedQuizzes={state.learnedQuizzes}
            onAward={awardActivity}
            onRecordMistake={recordMistake}
            onRecordDailyTest={recordDailyTest}
            onNavigate={setActiveSection}
            onTapWord={handleTapWord}
            activeToken={wordSelection?.token}
          />
        )}

        {activeSection === 'progress' && (
          <ProgressView student={state} onResetProgress={resetProgress} />
        )}

        {activeSection === 'about' && <AboutView uiLanguage={state.uiLanguage} />}
      </AppShell>

      {/* Global Interactive Word Helper Overlay */}
      <WordHelperDrawer
        selection={wordSelection}
        onClose={() => setWordSelection(null)}
        onSetStage={(stage) =>
          setWordSelection((prev) => (prev ? { ...prev, stage } : null))
        }
        onSaveWord={addToWordBank}
        onSaveCustomMeaning={handleSaveCustomMeaning}
        onCaptureOnlineWord={(payload) =>
          captureOnlineLearnings({ ...payload, source: 'tutor' })
        }
        savedWords={state.wordBank}
        uiLanguage={state.uiLanguage}
      />

      {/* Streak +20 Bonus Notice */}
      {streakBonusNotice && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 flex items-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-[#14182B] shadow-lg"
        >
          <Sparkles className="h-4 w-4" />
          <span>{streakBonusNotice}</span>
        </div>
      )}

      {/* Global Floating Signify Chat & Translator Drawer */}
      <FloatingSignifyDrawer
        student={state}
        uiLanguage={state.uiLanguage}
        hidden={activeSection === 'studio' || Boolean(wordSelection)}
        onCaptureLearnings={captureOnlineLearnings}
        onAppendTutorExchange={appendTutorExchange}
        onSaveLearnedTranslation={saveLearnedTranslation}
        onOpenFullWorkspace={() => setActiveSection('studio')}
        onTapWord={handleTapWord}
        activeToken={wordSelection?.token}
      />

      <OfflineIndicator />
    </MeaningsDisplayProvider>
  );
}
