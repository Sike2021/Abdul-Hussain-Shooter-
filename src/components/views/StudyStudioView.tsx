import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Loader2,
  MessageSquare,
  Play,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  LanguageDirection,
  MistakeRecord,
  NavSection,
  StudentState,
} from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';
import {
  buildOfflineTutorFallback,
  checkApiHealth,
  generateFromLearnings,
  sendTutorChat,
} from '../../utils/tutorApi';
import { UILanguageMode } from '../../utils/uiLanguage';
import { TappableSentence } from '../TappableSentence';

interface StudyStudioViewProps {
  student: StudentState;
  uiLanguage?: UILanguageMode;
  onAward: (params: {
    points: number;
    isCorrect: boolean;
    topic: string;
    direction?: LanguageDirection;
  }) => void;
  onRecordMistake: (m: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => void;
  onCaptureLearnings: (payload: {
    words?: Array<{
      word: string;
      sd: string;
      pos?: string;
      exampleEn?: string;
      exampleSd?: string;
    }>;
    sentences?: Array<{ en: string; sd: string; topic?: string; level?: number }>;
    quizzes?: Array<{
      topic: string;
      questionEn: string;
      questionSd: string;
      options: string[];
      correctIndex: number;
      explanationEn: string;
      explanationSd: string;
    }>;
    source: 'tutor' | 'generated';
  }) => void;
  onAppendTutorExchange: (entry: {
    role: 'user' | 'tutor';
    textEn: string;
    textSd?: string;
    extractedWordsCount?: number;
    extractedSentencesCount?: number;
    extractedQuizCount?: number;
  }) => void;
  onClearTutorHistory: () => void;
  onDeleteLearnedSentence: (id: string) => void;
  onDeleteLearnedQuiz: (id: string) => void;
  onNavigate: (section: NavSection) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

const STARTER_PROMPTS = [
  'Explain Present Perfect vs Past Simple with simple Sindhi examples',
  'Make 4 polite school & travel sentences using should and must',
  'Why do we say "He goes" instead of "He go"? Explain in Sindhi',
  'Give me 4 daily life English sentences with Sindhi meanings',
];

export const StudyStudioView: React.FC<StudyStudioViewProps> = ({
  student,
  uiLanguage = 'bilingual',
  onAward,
  onRecordMistake,
  onCaptureLearnings,
  onAppendTutorExchange,
  onClearTutorHistory,
  onDeleteLearnedSentence,
  onDeleteLearnedQuiz,
  onNavigate,
  onTapWord,
  activeToken,
}) => {
  const isBrowserOnline = useOnlineStatus();
  const isSd = uiLanguage === 'sd';
  const speechAvailable = isSpeechSupported();

  const [apiStatus, setApiStatus] = useState<{ checked: boolean; ok: boolean; aiConfigured: boolean }>({
    checked: false,
    ok: isBrowserOnline,
    aiConfigured: true,
  });
  const [activeTab, setActiveTab] = useState<'chat' | 'quizzes' | 'sentences'>('chat');
  const [promptInput, setPromptInput] = useState('');
  const [topicFocusInput, setTopicFocusInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [genLoading, setGenLoading] = useState<'quiz' | 'sentences' | 'revision' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Interactive Quiz Runner over student.learnedQuizzes
  const [quizIndex, setQuizIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    explanationEn: string;
    explanationSd: string;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!isBrowserOnline) {
      setApiStatus({ checked: true, ok: false, aiConfigured: false });
      return;
    }
    checkApiHealth().then((res) => {
      if (mounted) {
        setApiStatus({ checked: true, ok: res.ok, aiConfigured: res.aiConfigured });
      }
    });
    return () => {
      mounted = false;
    };
  }, [isBrowserOnline]);

  const isAiOnline = isBrowserOnline && apiStatus.ok && apiStatus.aiConfigured;
  const openMistakes = student.mistakes.filter((m) => !m.resolved);
  const customWordCount = Object.keys(student.customDictionary).length;

  const handleSendChat = async (textToSend?: string) => {
    const query = (textToSend ?? promptInput).trim();
    if (!query || chatLoading) return;

    setErrorBanner(null);
    setStatusMessage(null);
    if (!textToSend) setPromptInput('');

    onAppendTutorExchange({ role: 'user', textEn: query });

    if (!isBrowserOnline || !apiStatus.ok) {
      const offline = buildOfflineTutorFallback(query, student);
      onAppendTutorExchange({
        role: 'tutor',
        textEn: offline.replyEn,
        textSd: offline.replySd,
      });
      return;
    }

    setChatLoading(true);
    try {
      const history = student.tutorHistory.slice(-6).map((m) => ({
        role: m.role,
        text: m.textEn,
      }));
      const reply = await sendTutorChat({ message: query, history, student });

      const wordsCount = reply.extractedWords?.length || 0;
      const sentencesCount = reply.extractedSentences?.length || 0;
      const quizzesCount = reply.extractedQuizzes?.length || 0;

      onCaptureLearnings({
        words: reply.extractedWords,
        sentences: reply.extractedSentences,
        quizzes: reply.extractedQuizzes,
        source: 'tutor',
      });

      onAppendTutorExchange({
        role: 'tutor',
        textEn: reply.replyEn,
        textSd: reply.replySd,
        extractedWordsCount: wordsCount,
        extractedSentencesCount: sentencesCount,
        extractedQuizCount: quizzesCount,
      });

      setStatusMessage(
        `Saved ${wordsCount} words, ${sentencesCount} sentences, and ${quizzesCount} quiz offline for future study.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Online Study Tutor.';
      setErrorBanner(msg);
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateFromLearnings = async (mode: 'quiz' | 'sentences' | 'revision') => {
    if (genLoading) return;
    setErrorBanner(null);
    setStatusMessage(null);

    if (!isBrowserOnline || !apiStatus.ok) {
      setErrorBanner(
        'You are offline right now. You can still play all saved quizzes and sentences below.'
      );
      if (mode === 'quiz' && student.learnedQuizzes.length > 0) setActiveTab('quizzes');
      if (mode === 'sentences' && student.learnedSentences.length > 0) setActiveTab('sentences');
      return;
    }

    setGenLoading(mode);
    try {
      const res = await generateFromLearnings({
        mode,
        topicHint: topicFocusInput.trim() || undefined,
        student,
      });

      onCaptureLearnings({
        words: res.words,
        sentences: res.sentences,
        quizzes: res.quizzes,
        source: 'generated',
      });

      onAppendTutorExchange({
        role: 'tutor',
        textEn: res.summaryEn,
        textSd: res.summarySd,
        extractedWordsCount: res.words?.length || 0,
        extractedSentencesCount: res.sentences?.length || 0,
        extractedQuizCount: res.quizzes?.length || 0,
      });

      setStatusMessage(
        `Created & saved offline: ${res.words.length} words · ${res.sentences.length} sentences · ${res.quizzes.length} quizzes.`
      );

      if (mode === 'quiz' && res.quizzes.length > 0) {
        setQuizIndex(0);
        setPickedOption(null);
        setQuizFeedback(null);
        setActiveTab('quizzes');
      } else if (mode === 'sentences' && res.sentences.length > 0) {
        setActiveTab('sentences');
      } else {
        setActiveTab('chat');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate personalized practice.';
      setErrorBanner(msg);
    } finally {
      setGenLoading(null);
    }
  };

  const handleExportLearnings = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      customDictionary: student.customDictionary,
      wordBank: student.wordBank,
      learnedSentences: student.learnedSentences,
      learnedQuizzes: student.learnedQuizzes,
      tutorHistory: student.tutorHistory,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sikes-grammar-learnings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeQuiz =
    student.learnedQuizzes.length > 0
      ? student.learnedQuizzes[quizIndex % student.learnedQuizzes.length]
      : null;

  const submitQuizAnswer = () => {
    if (!activeQuiz || pickedOption === null || quizFeedback) return;
    const isCorrect = pickedOption === activeQuiz.correctIndex;
    onAward({
      points: isCorrect ? 10 : 0,
      isCorrect,
      topic: activeQuiz.topic,
    });
    if (!isCorrect) {
      onRecordMistake({
        source: 'lesson',
        topic: activeQuiz.topic,
        questionPrompt: activeQuiz.questionEn,
        studentAnswer: activeQuiz.options[pickedOption] || '',
        correctAnswer: activeQuiz.options[activeQuiz.correctIndex] || '',
        explanationEn: activeQuiz.explanationEn,
        explanationSd: activeQuiz.explanationSd,
        sessionLabel: 'Study Studio Saved Quiz',
        retryData: {
          type: 'mcq',
          options: activeQuiz.options,
          correctIndex: activeQuiz.correctIndex,
        },
      });
    }
    setQuizFeedback({
      correct: isCorrect,
      explanationEn: activeQuiz.explanationEn,
      explanationSd: activeQuiz.explanationSd,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div
        dir={isSd ? 'rtl' : 'ltr'}
        className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${
          isSd ? 'text-right font-sindhi' : ''
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-medium">
            {isAiOnline ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                <Wifi className="h-3.5 w-3.5" />
                <span>{isSd ? 'آن لائين اي آءِ استاد تيار آهي' : 'Online AI Tutor Active'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                <WifiOff className="h-3.5 w-3.5" />
                <span>
                  {!isBrowserOnline
                    ? isSd
                      ? 'آف لائين موڊ — محفوظ ٿيل سکيا تيار آهي'
                      : 'Offline Mode — Saved Learnings Ready'
                    : 'Online Server Offline — Local Library Active'}
                </span>
              </span>
            )}
            <span className="text-[#4E5673]">·</span>
            <span className="text-[#4E5673]">
              {isSd ? 'هر نئون لفظ ۽ جملو خودڪار محفوظ ٿئي ٿو' : 'Auto-saves everything offline'}
            </span>
          </div>

          <h1 className="mt-1.5 font-display text-2xl md:text-3xl font-bold text-[#14182B] [text-wrap:balance]">
            {isSd ? 'آن لائين ۽ آف لائين اسٽڊي اسٽوڊيو' : 'Online & Offline Study Studio'}
          </h1>
          <p className="mt-1 text-sm text-[#4E5673] max-w-2xl">
            {isSd
              ? 'هتي انگريزي گرامر بابت ڪو به سوال پڇو. هر نئون جملو، لفظي معنيٰ ۽ سوال خودڪار توهان جي ڊوائيس تي آف لائين مشق لاءِ محفوظ ٿي ويندو.'
              : 'Ask any grammar question or paste sentences while online. Every new word meaning, bilingual sentence, and practice question is saved on your device so you can keep studying offline.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportLearnings}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-[#4338CA]" />
          <span>{isSd ? 'محفوظ سکيا ڊائونلوڊ' : 'Export Learnings'}</span>
        </button>
      </div>

      {/* Feedback & Error Notices */}
      {statusMessage && (
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#065F46] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorBanner && (
        <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-medium text-[#9F1239]">
          {errorBanner}
        </div>
      )}

      {/* Two-Zone Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Interactive Zone */}
        <section className="lg:col-span-8 rounded-2xl border border-[#DFE4F0] bg-white overflow-hidden">
          {/* Segmented Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#DFE4F0] bg-[#F8F9FC]">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8]">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  activeTab === 'chat'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                {isSd ? 'استاد سان ڳالهه ٻولهه' : 'Talk & Learn'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quizzes')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap tabular-nums ${
                  activeTab === 'quizzes'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                {isSd ? 'محفوظ سوال' : 'Saved Quizzes'} ({student.learnedQuizzes.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sentences')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap tabular-nums ${
                  activeTab === 'sentences'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                {isSd ? 'محفوظ جملا' : 'Saved Sentences'} ({student.learnedSentences.length})
              </button>
            </div>

            {activeTab === 'chat' && student.tutorHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearTutorHistory}
                className="text-xs font-medium text-[#4E5673] hover:text-[#F43F5E] cursor-pointer"
              >
                Clear Chat
              </button>
            )}
          </div>

          {/* Tab 1: Talk & Learn */}
          {activeTab === 'chat' && (
            <div className="p-5 space-y-5">
              {/* Quick Starter Prompts */}
              <div className="flex flex-wrap gap-2">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    disabled={chatLoading}
                    onClick={() => handleSendChat(starter)}
                    className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs font-medium text-[#14182B] hover:border-[#4338CA] hover:text-[#4338CA] transition cursor-pointer text-left"
                  >
                    {starter}
                  </button>
                ))}
              </div>

              {/* Conversation Thread */}
              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {student.tutorHistory.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-6 text-center space-y-2">
                    <MessageSquare className="h-7 w-7 text-[#4338CA] mx-auto" />
                    <p className="font-display text-base font-bold text-[#14182B]">
                      {isSd
                        ? 'ڪو به سوال لکو يا مٿين مان چونڊيو'
                        : 'Ask anything about English Grammar or Translation'}
                    </p>
                    <p className="text-xs text-[#4E5673] max-w-md mx-auto">
                      Every answer automatically extracts Sindhi word meanings, bilingual sentences, and check questions into your offline device storage.
                    </p>
                  </div>
                ) : (
                  student.tutorHistory.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        msg.role === 'user'
                          ? 'border-[#C7D2FE] bg-[#EEF1F8]/60 ml-6'
                          : 'border-[#DFE4F0] bg-[#F8F9FC] mr-4'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                        <span className="font-semibold text-[#14182B]">
                          {msg.role === 'user' ? 'You' : "Sike's Tutor"}
                        </span>
                        {msg.role === 'tutor' && (
                          <div className="flex items-center gap-2">
                            {speechAvailable && (
                              <button
                                type="button"
                                onClick={() => speakWordOffline(msg.textEn, 0.9)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>Listen</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <TappableSentence
                        text={msg.textEn}
                        lang="en"
                        onTapWord={onTapWord}
                        activeToken={activeToken}
                        className="text-sm md:text-base font-medium text-[#14182B]"
                      />

                      {msg.textSd && (
                        <div className="pt-2 border-t border-[#DFE4F0]">
                          <TappableSentence
                            text={msg.textSd}
                            lang="sd"
                            onTapWord={onTapWord}
                            activeToken={activeToken}
                            className="text-base text-[#4338CA]"
                          />
                        </div>
                      )}

                      {msg.role === 'tutor' &&
                        ((msg.extractedWordsCount || 0) > 0 ||
                          (msg.extractedSentencesCount || 0) > 0 ||
                          (msg.extractedQuizCount || 0) > 0) && (
                          <div className="pt-1 text-[11px] font-medium text-[#059669] tabular-nums">
                            Saved offline: {msg.extractedWordsCount || 0} words ·{' '}
                            {msg.extractedSentencesCount || 0} sentences ·{' '}
                            {msg.extractedQuizCount || 0} quiz
                          </div>
                        )}
                    </div>
                  ))
                )}

                {chatLoading && (
                  <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 flex items-center gap-2.5 text-xs font-semibold text-[#4338CA]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Thinking in English &amp; Sindhi and saving learnings offline...</span>
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat();
                }}
                className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[#EEF1F8]"
              >
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder={
                    isAiOnline
                      ? 'Ask a grammar question, translate a sentence, or request examples...'
                      : 'Offline search: type a word or sentence to check saved learnings...'
                  }
                  className="flex-1 min-h-[46px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2.5 text-sm text-[#14182B] focus:outline-none focus:border-[#4338CA]"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !promptInput.trim()}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" />
                  <span>{isAiOnline ? 'Ask Tutor' : 'Check Offline'}</span>
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Playable Saved Quizzes */}
          {activeTab === 'quizzes' && (
            <div className="p-5 space-y-5">
              {!activeQuiz ? (
                <div className="rounded-xl border border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-8 text-center space-y-3">
                  <Sparkles className="h-7 w-7 text-[#4338CA] mx-auto" />
                  <p className="font-display text-base font-bold text-[#14182B]">
                    No saved quizzes yet
                  </p>
                  <p className="text-xs text-[#4E5673] max-w-md mx-auto">
                    Ask a question in Talk &amp; Learn or click &ldquo;Quiz Me on Weak Topics&rdquo; to generate personalized offline quizzes from your learnings.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                    <span className="font-semibold text-[#4338CA]">
                      {activeQuiz.topic} · {activeQuiz.source === 'generated' ? 'From Your Learnings' : 'From Tutor Chat'}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono tabular-nums">
                        Quiz {(quizIndex % student.learnedQuizzes.length) + 1} /{' '}
                        {student.learnedQuizzes.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteLearnedQuiz(activeQuiz.id);
                          setPickedOption(null);
                          setQuizFeedback(null);
                        }}
                        className="text-[#4E5673] hover:text-[#F43F5E] cursor-pointer"
                        title="Remove saved quiz"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-2">
                    <TappableSentence
                      text={activeQuiz.questionEn}
                      lang="en"
                      onTapWord={onTapWord}
                      activeToken={activeToken}
                      className="text-base md:text-lg font-semibold text-[#14182B]"
                    />
                    {activeQuiz.questionSd && (
                      <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">
                        {activeQuiz.questionSd}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeQuiz.options.map((opt, oIdx) => {
                      const isPicked = pickedOption === oIdx;
                      const showRight = quizFeedback && oIdx === activeQuiz.correctIndex;
                      const showWrong = quizFeedback && isPicked && !quizFeedback.correct;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={Boolean(quizFeedback)}
                          onClick={() => setPickedOption(oIdx)}
                          className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition cursor-pointer ${
                            showRight
                              ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                              : showWrong
                                ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]'
                                : isPicked
                                  ? 'border-[#4338CA] bg-[#4338CA] text-white'
                                  : 'border-[#DFE4F0] bg-white hover:border-[#4338CA]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {!quizFeedback ? (
                    <button
                      type="button"
                      disabled={pickedOption === null}
                      onClick={submitQuizAnswer}
                      className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold ${
                            quizFeedback.correct ? 'text-[#059669]' : 'text-[#F43F5E]'
                          }`}
                        >
                          {quizFeedback.correct ? 'Correct! +10 pts' : 'Saved to Mistake Notebook'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setQuizIndex((i) => i + 1);
                            setPickedOption(null);
                            setQuizFeedback(null);
                          }}
                          className="min-h-[38px] rounded-xl bg-[#14182B] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          Next Quiz
                        </button>
                      </div>
                      <p className="text-xs text-[#14182B]">{quizFeedback.explanationEn}</p>
                      {quizFeedback.explanationSd && (
                        <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
                          {quizFeedback.explanationSd}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Saved Online Sentences */}
          {activeTab === 'sentences' && (
            <div className="p-5 space-y-4">
              {student.learnedSentences.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-8 text-center space-y-2">
                  <BookOpen className="h-7 w-7 text-[#4338CA] mx-auto" />
                  <p className="font-display text-base font-bold text-[#14182B]">
                    No online sentences saved yet
                  </p>
                  <p className="text-xs text-[#4E5673] max-w-md mx-auto">
                    Any sentences produced when talking with the Online Tutor or generated from your words appear here and inside the Translation Arena &amp; Daily Tests.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {student.learnedSentences.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                        <span className="font-semibold text-[#4338CA]">
                          L{s.level} · {s.topic} · {s.createdAt}
                        </span>
                        <div className="flex items-center gap-2">
                          {speechAvailable && (
                            <button
                              type="button"
                              onClick={() => speakWordOffline(s.en, 0.85)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Listen</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteLearnedSentence(s.id)}
                            className="text-[#4E5673] hover:text-[#F43F5E] cursor-pointer"
                            title="Delete saved sentence"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <TappableSentence
                        text={s.en}
                        lang="en"
                        onTapWord={onTapWord}
                        activeToken={activeToken}
                        className="text-base font-semibold text-[#14182B]"
                      />
                      <div className="pt-2 border-t border-[#DFE4F0]">
                        <TappableSentence
                          text={s.sd}
                          lang="sd"
                          onTapWord={onTapWord}
                          activeToken={activeToken}
                          className="text-base text-[#4338CA]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Control Deck: Make Things From My Learnings */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#14182B]">
              {isSd ? 'توهان جي سکيا مان نئون مواد ٺاهيو' : 'Build From My Learnings'}
            </h2>
            <p className="mt-1 text-xs text-[#4E5673] leading-relaxed">
              {isSd
                ? 'ايپ توهان جي محفوظ لفظن، غلطين ۽ موضوعن مان نوان سوال ۽ جملا ٺاهي آف لائين محفوظ ڪري ٿي.'
                : 'Uses your saved words, open mistakes, and weak grammar topics to create personalized practice that saves offline.'}
            </p>
          </div>

          {/* Live Device Memory Tallies */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3">
              <div className="text-[#4E5673]">Learned Words</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#14182B] tabular-nums">
                {student.wordBank.length + customWordCount}
              </div>
            </div>
            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3">
              <div className="text-[#4E5673]">Saved Sentences</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#4338CA] tabular-nums">
                {student.learnedSentences.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3">
              <div className="text-[#4E5673]">Saved Quizzes</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#059669] tabular-nums">
                {student.learnedQuizzes.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3">
              <div className="text-[#4E5673]">Mistakes to Fix</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#F43F5E] tabular-nums">
                {openMistakes.length}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="studio-topic" className="text-xs font-semibold text-[#14182B] block">
              Optional Topic Focus
            </label>
            <input
              id="studio-topic"
              type="text"
              value={topicFocusInput}
              onChange={(e) => setTopicFocusInput(e.target.value)}
              placeholder="e.g. Future Tense, Prepositions, Travel..."
              className="w-full min-h-[40px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-xs focus:outline-none focus:border-[#4338CA]"
            />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={Boolean(genLoading)}
              onClick={() => handleGenerateFromLearnings('quiz')}
              className="w-full min-h-[44px] rounded-xl bg-[#4338CA] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3730A3] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {genLoading === 'quiz' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              <span>Quiz Me on My Weak Topics</span>
            </button>

            <button
              type="button"
              disabled={Boolean(genLoading)}
              onClick={() => handleGenerateFromLearnings('sentences')}
              className="w-full min-h-[44px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2.5 text-xs font-semibold text-[#14182B] hover:border-[#4338CA] hover:text-[#4338CA] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {genLoading === 'sentences' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#4338CA]" />
              )}
              <span>Make Sentences From My Words</span>
            </button>

            <button
              type="button"
              disabled={Boolean(genLoading)}
              onClick={() => handleGenerateFromLearnings('revision')}
              className="w-full min-h-[44px] rounded-xl border border-[#DFE4F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#14182B] hover:border-[#4338CA] hover:text-[#4338CA] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {genLoading === 'revision' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BookOpen className="h-4 w-4 text-[#059669]" />
              )}
              <span>Turn Mistakes Into Revision Notes</span>
            </button>
          </div>

          <div className="pt-3 border-t border-[#EEF1F8] space-y-2 text-xs text-[#4E5673]">
            <p className="font-semibold text-[#14182B]">Reused Offline Across App:</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('word-helper')}
                className="text-[#4338CA] font-semibold hover:underline cursor-pointer"
              >
                Sentence Library
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="text-[#4338CA] font-semibold hover:underline cursor-pointer"
              >
                Translation Arena
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('daily-test')}
                className="text-[#4338CA] font-semibold hover:underline cursor-pointer"
              >
                Daily Test
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
