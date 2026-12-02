import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Languages,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  LearnedTranslationRecord,
  SentenceTranslationBreakdown,
  StudentState,
} from '../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../utils/offlinePronunciation';
import {
  buildOfflineHowAndWhyTranslation,
  buildOfflineTutorFallback,
  checkApiHealth,
  sendTutorChat,
  translateWithSignify,
} from '../utils/tutorApi';
import { UILanguageMode } from '../utils/uiLanguage';
import { TappableSentence } from './TappableSentence';

interface FloatingSignifyDrawerProps {
  student: StudentState;
  uiLanguage: UILanguageMode;
  hidden?: boolean;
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
  onSaveLearnedTranslation: (record: Omit<LearnedTranslationRecord, 'id' | 'createdAt'>) => void;
  onOpenFullWorkspace: () => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

interface QuickTranslationResult {
  sourceText: string;
  sourceLang: 'en' | 'sd';
  fullTranslation: string;
  overallHowAndWhyEn: string;
  overallHowAndWhySd: string;
  sentences: SentenceTranslationBreakdown[];
  badge: string;
}

export const FloatingSignifyDrawer: React.FC<FloatingSignifyDrawerProps> = ({
  student,
  uiLanguage,
  hidden = false,
  onCaptureLearnings,
  onAppendTutorExchange,
  onSaveLearnedTranslation,
  onOpenFullWorkspace,
  onTapWord,
  activeToken,
}) => {
  const isBrowserOnline = useOnlineStatus();
  const isSd = uiLanguage === 'sd';
  const speechAvailable = isSpeechSupported();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'translate'>('chat');
  const [apiStatus, setApiStatus] = useState<{ ok: boolean; aiConfigured: boolean }>({
    ok: isBrowserOnline,
    aiConfigured: true,
  });

  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [translateInput, setTranslateInput] = useState('');
  const [translateLoading, setTranslateLoading] = useState(false);
  const [quickTrans, setQuickTrans] = useState<QuickTranslationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (!isBrowserOnline) {
      setApiStatus({ ok: false, aiConfigured: false });
      return;
    }
    let mounted = true;
    checkApiHealth().then((res) => {
      if (mounted) setApiStatus({ ok: res.ok, aiConfigured: res.aiConfigured });
    });
    return () => {
      mounted = false;
    };
  }, [open, isBrowserOnline]);

  const isAiOnline = isBrowserOnline && apiStatus.ok && apiStatus.aiConfigured;

  const handleQuickChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = chatInput.trim();
    if (!query || chatLoading) return;

    setErrorMsg(null);
    setChatInput('');
    onAppendTutorExchange({ role: 'user', textEn: query });

    if (!isAiOnline) {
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
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Signify AI is currently unavailable.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleQuickTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = translateInput.trim();
    if (!text || translateLoading) return;
    setErrorMsg(null);

    if (!isAiOnline) {
      const offline = buildOfflineHowAndWhyTranslation(text, student);
      setQuickTrans({
        ...offline.record,
        badge: offline.fromSavedMemory ? 'Loaded from Saved Memory' : 'Offline Grammar Estimate',
      });
      return;
    }

    setTranslateLoading(true);
    try {
      const res = await translateWithSignify({ text, direction: 'auto' });
      const sourceLang: 'en' | 'sd' = res.detectedLang === 'sd' ? 'sd' : 'en';
      const payload: Omit<LearnedTranslationRecord, 'id' | 'createdAt'> = {
        sourceText: text,
        sourceLang,
        fullTranslation: res.fullTranslation,
        overallHowAndWhyEn: res.overallHowAndWhyEn,
        overallHowAndWhySd: res.overallHowAndWhySd,
        sentences: res.sentences,
      };
      onSaveLearnedTranslation(payload);
      setQuickTrans({
        ...payload,
        badge: 'Signify AI · Auto-saved Offline',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to translate right now.');
    } finally {
      setTranslateLoading(false);
    }
  };

  if (hidden) return null;

  return (
    <>
      {/* Bottom-Right Floating Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Signify Chat & Translator"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#4338CA] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#3730A3] active:scale-[0.98] transition cursor-pointer"
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className={isSd ? 'font-sindhi' : ''}>
            {isSd ? 'سگنيفائي پڇو' : 'Ask Signify'}
          </span>
        </button>
      )}

      {/* Slide-Over Quick Signify Drawer */}
      {open && (
        <div className="fixed inset-0 z-40 flex justify-end bg-[#14182B]/40 backdrop-blur-xs">
          <div
            role="dialog"
            aria-label="Signify Quick Assistant"
            className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#DFE4F0] flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-[#DFE4F0] bg-[#F8F9FC] flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#4338CA]" />
                  <span className="font-display text-base font-bold text-[#14182B]">
                    Signify AI Quick Assistant
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium">
                  {isAiOnline ? (
                    <span className="inline-flex items-center gap-1 text-[#059669]">
                      <Wifi className="h-3 w-3" />
                      <span>Online · Auto-saves offline</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#D97706]">
                      <WifiOff className="h-3 w-3" />
                      <span>Offline Memory Active</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenFullWorkspace();
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                >
                  <span>Full Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Signify Drawer"
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#4E5673] hover:bg-[#EEF1F8] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Segmented Mode Bar */}
            <div className="px-4 py-2.5 border-b border-[#EEF1F8] flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8] w-full">
                <button
                  type="button"
                  onClick={() => setMode('chat')}
                  className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'chat' ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Quick Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('translate')}
                  className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'translate' ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
                  }`}
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>Translate &amp; Why</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="mx-4 mt-3 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs text-[#9F1239]">
                {errorMsg}
              </div>
            )}

            {/* Mode 1: Quick Chat */}
            {mode === 'chat' && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {student.tutorHistory.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-5 text-center space-y-1.5">
                      <p className="text-sm font-bold text-[#14182B]">
                        Ask Signify anywhere in the app
                      </p>
                      <p className="text-xs text-[#4E5673]">
                        Every question and answer saves word meanings and sentences offline automatically.
                      </p>
                    </div>
                  ) : (
                    student.tutorHistory.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl border p-3 space-y-1.5 ${
                          msg.role === 'user'
                            ? 'border-[#C7D2FE] bg-[#EEF1F8]/60 ml-6'
                            : 'border-[#DFE4F0] bg-[#F8F9FC] mr-3'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#4E5673]">
                          <span className="font-semibold text-[#14182B]">
                            {msg.role === 'user' ? 'You' : 'Signify AI'}
                          </span>
                          {msg.role === 'tutor' && speechAvailable && (
                            <button
                              type="button"
                              onClick={() => speakWordOffline(msg.textEn, 0.9)}
                              className="inline-flex items-center gap-1 text-[#4338CA] font-semibold hover:underline cursor-pointer"
                            >
                              <Volume2 className="h-3 w-3" />
                              <span>Listen</span>
                            </button>
                          )}
                        </div>
                        <TappableSentence
                          text={msg.textEn}
                          lang="en"
                          onTapWord={onTapWord}
                          activeToken={activeToken}
                          className="text-sm text-[#14182B]"
                        />
                        {msg.textSd && (
                          <div className="pt-1.5 border-t border-[#DFE4F0]">
                            <TappableSentence
                              text={msg.textSd}
                              lang="sd"
                              onTapWord={onTapWord}
                              activeToken={activeToken}
                              className="text-sm text-[#4338CA]"
                            />
                          </div>
                        )}
                        {msg.role === 'tutor' &&
                          ((msg.extractedWordsCount || 0) > 0 ||
                            (msg.extractedSentencesCount || 0) > 0 ||
                            (msg.extractedQuizCount || 0) > 0) && (
                            <div className="text-[11px] font-medium text-[#059669] tabular-nums">
                              Saved offline: {msg.extractedWordsCount || 0} words ·{' '}
                              {msg.extractedSentencesCount || 0} sentences ·{' '}
                              {msg.extractedQuizCount || 0} quiz
                            </div>
                          )}
                      </div>
                    ))
                  )}
                  {chatLoading && (
                    <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 flex items-center gap-2 text-xs font-semibold text-[#4338CA]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signify is thinking &amp; saving offline...</span>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleQuickChatSubmit}
                  className="p-3.5 border-t border-[#DFE4F0] bg-[#F8F9FC] flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      isAiOnline
                        ? 'Ask grammar question or example...'
                        : 'Search saved offline learnings...'
                    }
                    className="flex-1 min-h-[42px] rounded-xl border border-[#DFE4F0] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#4338CA]"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="min-h-[42px] rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isAiOnline ? 'Ask' : 'Search'}</span>
                  </button>
                </form>
              </>
            )}

            {/* Mode 2: Quick Translator (Word-by-Word + How & Why) */}
            {mode === 'translate' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <form onSubmit={handleQuickTranslate} className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={translateInput}
                    onChange={(e) => setTranslateInput(e.target.value)}
                    placeholder="Paste English or Sindhi text for instant translation, word-by-word meanings, and bilingual How & Why explanation..."
                    className="w-full rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 text-xs text-[#14182B] focus:outline-none focus:border-[#4338CA]"
                  />
                  <button
                    type="submit"
                    disabled={translateLoading || !translateInput.trim()}
                    className="w-full min-h-[42px] rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {translateLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Languages className="h-4 w-4" />
                    )}
                    <span>Translate &amp; Explain Why</span>
                  </button>
                </form>

                {quickTrans && (
                  <div className="space-y-3 pt-2 border-t border-[#EEF1F8]">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#059669]">
                      <span>{quickTrans.badge}</span>
                      {speechAvailable && (
                        <button
                          type="button"
                          onClick={() =>
                            speakWordOffline(
                              quickTrans.sourceLang === 'en'
                                ? quickTrans.sourceText
                                : quickTrans.fullTranslation,
                              0.85
                            )
                          }
                          className="inline-flex items-center gap-1 text-[#4338CA] hover:underline cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen</span>
                        </button>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#4E5673]">Translation</div>
                      <TappableSentence
                        text={quickTrans.fullTranslation}
                        lang={quickTrans.sourceLang === 'en' ? 'sd' : 'en'}
                        onTapWord={onTapWord}
                        activeToken={activeToken}
                        className="text-sm font-semibold text-[#14182B]"
                      />
                    </div>

                    <div className="rounded-xl border border-[#DFE4F0] bg-white p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#4338CA]">
                        How &amp; Why (انگريزي + سنڌي)
                      </div>
                      <p className="text-xs text-[#14182B]">{quickTrans.overallHowAndWhyEn}</p>
                      <p
                        dir="rtl"
                        lang="sd"
                        className="font-sindhi text-sm text-[#4338CA] text-right"
                      >
                        {quickTrans.overallHowAndWhySd}
                      </p>
                    </div>

                    {quickTrans.sentences.map((sent, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 space-y-2"
                      >
                        <div className="text-[11px] font-semibold text-[#4338CA]">
                          Sentence {idx + 1} · {sent.topic}
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {sent.wordBreakdown.map((wb, wIdx) => (
                            <div
                              key={wIdx}
                              className="rounded-lg bg-white border border-[#EEF1F8] p-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#14182B]">{wb.word}</span>
                                <span
                                  dir={quickTrans.sourceLang === 'en' ? 'rtl' : 'ltr'}
                                  className={`font-semibold text-[#4338CA] ${
                                    quickTrans.sourceLang === 'en' ? 'font-sindhi' : ''
                                  }`}
                                >
                                  {wb.meaning}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#4E5673] mt-0.5">
                                {wb.whyInSentenceEn}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
