import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  FilePlus2,
  Languages,
  Loader2,
  MessageSquare,
  Play,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  CustomSindhiWordEntry,
  LanguageDirection,
  LearnedQuizRecord,
  LearnedSentenceRecord,
  LearnedTranslationRecord,
  MistakeRecord,
  NavSection,
  SentenceTranslationBreakdown,
  StudentState,
  WordBankEntry,
} from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';
import {
  buildOfflineHowAndWhyTranslation,
  buildOfflineTutorFallback,
  checkApiHealth,
  generateFromLearnings,
  sendTutorChat,
  translateWithSignify,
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
  onSaveLearnedTranslation: (record: Omit<LearnedTranslationRecord, 'id' | 'createdAt'>) => void;
  onDeleteLearnedTranslation: (id: string) => void;
  onSaveCustomWord: (word: string, sd: string, pos?: string) => void;
  onAddToWordBank: (entry: Omit<WordBankEntry, 'id' | 'learned' | 'addedAt'>) => void;
  onImportOfflinePack: (pack: {
    customDictionary?: Record<string, CustomSindhiWordEntry>;
    learnedSentences?: LearnedSentenceRecord[];
    learnedTranslations?: LearnedTranslationRecord[];
    learnedQuizzes?: LearnedQuizRecord[];
    wordBank?: WordBankEntry[];
  }) => { importedWords: number; importedSentences: number; importedTranslations: number };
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

const TRANSLATOR_SAMPLES = [
  'She has been studying English carefully because she wants to speak clearly at school.',
  'مان روزانو صبح جو پنهنجي دوستن سان گڏ اسڪول ويندو آهيان.',
  'If you practice every day, your grammar and translation will become natural.',
];

interface ActiveTranslationView {
  sourceText: string;
  sourceLang: 'en' | 'sd';
  fullTranslation: string;
  overallHowAndWhyEn: string;
  overallHowAndWhySd: string;
  sentences: SentenceTranslationBreakdown[];
  badgeText: string;
}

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
  onSaveLearnedTranslation,
  onDeleteLearnedTranslation,
  onSaveCustomWord,
  onAddToWordBank,
  onImportOfflinePack,
  onNavigate,
  onTapWord,
  activeToken,
}) => {
  const isBrowserOnline = useOnlineStatus();
  const isSd = uiLanguage === 'sd';
  const speechAvailable = isSpeechSupported();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [apiStatus, setApiStatus] = useState<{ checked: boolean; ok: boolean; aiConfigured: boolean }>({
    checked: false,
    ok: isBrowserOnline,
    aiConfigured: true,
  });

  const [activeTab, setActiveTab] = useState<'chat' | 'translate' | 'add-data' | 'library'>('chat');
  const [librarySubTab, setLibrarySubTab] = useState<'quizzes' | 'sentences'>('quizzes');

  // Chat states
  const [promptInput, setPromptInput] = useState('');
  const [topicFocusInput, setTopicFocusInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [genLoading, setGenLoading] = useState<'quiz' | 'sentences' | 'revision' | null>(null);

  // Translator states
  const [translateInput, setTranslateInput] = useState('');
  const [translateDirection, setTranslateDirection] = useState<'auto' | 'en-to-sd' | 'sd-to-en'>('auto');
  const [translateLoading, setTranslateLoading] = useState(false);
  const [translationResult, setTranslationResult] = useState<ActiveTranslationView | null>(null);

  // Zero-code Offline Data Adder states
  const [newWordEn, setNewWordEn] = useState('');
  const [newWordSd, setNewWordSd] = useState('');
  const [newWordPos, setNewWordPos] = useState('Verb');
  const [newWordExEn, setNewWordExEn] = useState('');
  const [newWordExSd, setNewWordExSd] = useState('');

  const [newSentEn, setNewSentEn] = useState('');
  const [newSentSd, setNewSentSd] = useState('');
  const [newSentTopic, setNewSentTopic] = useState('Daily Life');
  const [newSentWhyEn, setNewSentWhyEn] = useState('');
  const [newSentWhySd, setNewSentWhySd] = useState('');

  const [bulkText, setBulkText] = useState('');

  // Feedback / status
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Saved quiz runner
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

    if (!isBrowserOnline || !apiStatus.ok || !apiStatus.aiConfigured) {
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
        `Signify auto-saved ${wordsCount} words, ${sentencesCount} sentences, and ${quizzesCount} quiz into offline memory.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Signify AI right now.';
      setErrorBanner(msg);
    } finally {
      setChatLoading(false);
    }
  };

  const handleTranslate = async (textOverride?: string) => {
    const text = (textOverride ?? translateInput).trim();
    if (!text || translateLoading) return;
    if (textOverride) setTranslateInput(textOverride);

    setErrorBanner(null);
    setStatusMessage(null);

    if (!isAiOnline) {
      const offline = buildOfflineHowAndWhyTranslation(text, student);
      setTranslationResult({
        ...offline.record,
        badgeText: offline.fromSavedMemory
          ? 'Loaded from Saved Offline Memory'
          : 'Translated Offline (Grammar & Saved Dictionary)',
      });
      setStatusMessage(
        offline.fromSavedMemory
          ? 'Loaded exact bilingual translation and How & Why explanation from offline memory.'
          : 'Offline translation prepared using saved dictionary and Sindhi grammar order rules.'
      );
      return;
    }

    setTranslateLoading(true);
    try {
      const res = await translateWithSignify({ text, direction: translateDirection });
      const detectedLang: 'en' | 'sd' = res.detectedLang === 'sd' ? 'sd' : 'en';

      const payload: Omit<LearnedTranslationRecord, 'id' | 'createdAt'> = {
        sourceText: text,
        sourceLang: detectedLang,
        fullTranslation: res.fullTranslation,
        overallHowAndWhyEn: res.overallHowAndWhyEn,
        overallHowAndWhySd: res.overallHowAndWhySd,
        sentences: res.sentences,
      };

      onSaveLearnedTranslation(payload);
      setTranslationResult({
        ...payload,
        badgeText: 'Translated by Signify AI · Auto-saved Offline',
      });

      const wordCount = res.sentences.reduce((acc, s) => acc + (s.wordBreakdown?.length || 0), 0);
      setStatusMessage(
        `Signify translated ${res.sentences.length} sentence(s) & ${wordCount} word meanings — auto-saved to offline memory.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Translation request failed.';
      setErrorBanner(msg);
    } finally {
      setTranslateLoading(false);
    }
  };

  const handleGenerateFromLearnings = async (mode: 'quiz' | 'sentences' | 'revision') => {
    if (genLoading) return;
    setErrorBanner(null);
    setStatusMessage(null);

    if (!isAiOnline) {
      setErrorBanner(
        'You are offline right now. Opening your saved offline quizzes and sentences instead.'
      );
      if (mode === 'quiz' && student.learnedQuizzes.length > 0) {
        setActiveTab('library');
        setLibrarySubTab('quizzes');
      } else if (mode === 'sentences' && student.learnedSentences.length > 0) {
        setActiveTab('library');
        setLibrarySubTab('sentences');
      }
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
        `Created & auto-saved offline: ${res.words.length} words · ${res.sentences.length} sentences · ${res.quizzes.length} quizzes.`
      );

      if (mode === 'quiz' && res.quizzes.length > 0) {
        setQuizIndex(0);
        setPickedOption(null);
        setQuizFeedback(null);
        setActiveTab('library');
        setLibrarySubTab('quizzes');
      } else if (mode === 'sentences' && res.sentences.length > 0) {
        setActiveTab('library');
        setLibrarySubTab('sentences');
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

  const handleAddCustomWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = newWordEn.trim();
    const sd = newWordSd.trim();
    if (!w || !sd) return;
    onSaveCustomWord(w, sd, newWordPos);
    onAddToWordBank({
      word: w,
      sindhiMeaning: sd,
      alternativeMeanings: [],
      partOfSpeech: newWordPos,
      exampleEn: newWordExEn.trim() || `Practice using "${w}" in daily English.`,
      exampleSd: newWordExSd.trim(),
      isPhrase: w.includes(' '),
    });
    setNewWordEn('');
    setNewWordSd('');
    setNewWordExEn('');
    setNewWordExSd('');
    setStatusMessage(`Added "${w}" (${sd}) to offline dictionary & Word Bank.`);
  };

  const handleAddCustomSentenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const en = newSentEn.trim();
    const sd = newSentSd.trim();
    if (!en || !sd) return;

    const whyEn =
      newSentWhyEn.trim() ||
      `Custom bilingual sentence (${newSentTopic}): English follows Subject + Verb + Object while Sindhi places the verb phrase at the end.`;
    const whySd =
      newSentWhySd.trim() ||
      `ذاتي شامل ڪيل جملو (${newSentTopic}): انگريزي ۽ سنڌي جملي جي ترتيب موجب هي معنيٰ بيهي ٿي.`;

    const tokens = en.split(/\s+/).filter(Boolean);
    onSaveLearnedTranslation({
      sourceText: en,
      sourceLang: 'en',
      fullTranslation: sd,
      overallHowAndWhyEn: whyEn,
      overallHowAndWhySd: whySd,
      sentences: [
        {
          original: en,
          translation: sd,
          topic: newSentTopic.trim() || 'Custom Sentence',
          level: 3,
          howAndWhyEn: whyEn,
          howAndWhySd: whySd,
          wordBreakdown: tokens.map((tok) => ({
            word: tok,
            meaning: student.customDictionary[tok.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, '')]?.sd || 'لفظ',
            pos: 'Word',
            whyInSentenceEn: `Part of "${en}".`,
            whyInSentenceSd: 'جملي جو حصو.',
          })),
        },
      ],
    });

    setNewSentEn('');
    setNewSentSd('');
    setNewSentWhyEn('');
    setNewSentWhySd('');
    setStatusMessage(
      'Added sentence + How & Why explanation offline. Now live in Translator, Arena, and Tests!'
    );
  };

  const handleBulkImportSubmit = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const dictToAdd: Record<string, CustomSindhiWordEntry> = {};
    const sentencesToAdd: LearnedSentenceRecord[] = [];
    const today = new Date().toISOString().slice(0, 10);

    for (const line of lines) {
      const sepMatch = line.match(/^(.+?)\s*(?:=|\||->)\s*(.+)$/);
      if (!sepMatch) continue;
      const left = sepMatch[1].trim();
      const right = sepMatch[2].trim();
      if (!left || !right) continue;

      if (left.split(/\s+/).length >= 3 || line.includes('|')) {
        sentencesToAdd.push({
          id: `ls-bulk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          en: left,
          sd: right,
          topic: 'Custom Pack',
          level: 3,
          source: 'tutor',
          createdAt: today,
        });
      } else {
        dictToAdd[left.toLowerCase()] = { sd: right, pos: 'Custom Word' };
      }
    }

    const res = onImportOfflinePack({
      customDictionary: dictToAdd,
      learnedSentences: sentencesToAdd,
    });
    setBulkText('');
    setStatusMessage(
      `Imported ${res.importedWords} new words and ${res.importedSentences} new sentences into offline memory!`
    );
  };

  const handleExportLearnings = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      customDictionary: student.customDictionary,
      wordBank: student.wordBank,
      learnedSentences: student.learnedSentences,
      learnedTranslations: student.learnedTranslations || [],
      learnedQuizzes: student.learnedQuizzes,
      tutorHistory: student.tutorHistory,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signify-sikes-offline-pack-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJsonFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorBanner(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = onImportOfflinePack(parsed);
      setStatusMessage(
        `Pack imported offline: +${res.importedWords} words, +${res.importedSentences} sentences, +${res.importedTranslations} rich translations.`
      );
    } catch {
      setErrorBanner('Could not read JSON file. Please pick an exported Signify offline data pack.');
    } finally {
      e.target.value = '';
    }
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
        sessionLabel: 'Signify Saved Quiz',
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
          <div className="flex items-center gap-2 text-xs font-medium flex-wrap">
            {isAiOnline ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                <Wifi className="h-3.5 w-3.5" />
                <span>{isSd ? 'سگنيفائي آن لائين اي آءِ تيار آهي' : 'Signify AI Online Ready'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                <WifiOff className="h-3.5 w-3.5" />
                <span>
                  {!isBrowserOnline
                    ? isSd
                      ? 'آف لائين موڊ — محفوظ سکيا فعال آهي'
                      : 'Offline Mode — Saved Memory Active'
                    : 'Signify Server Offline — Local Memory Active'}
                </span>
              </span>
            )}
            <span className="text-[#4E5673]">·</span>
            <span className="text-[#4E5673]">
              {isSd
                ? 'هر ترجمو، لفظي معنيٰ ۽ چيٽ خودڪار آف لائين محفوظ ٿئي ٿي'
                : 'Auto-saves every chat, word meaning & translation offline'}
            </span>
          </div>

          <h1 className="mt-1.5 font-display text-2xl md:text-3xl font-bold text-[#14182B] [text-wrap:balance]">
            {isSd ? 'سگنيفائي چيٽ، مترجم ۽ آف لائين ڊيٽا' : 'Signify Chat, Deep Translator & Offline Memory'}
          </h1>
          <p className="mt-1 text-sm text-[#4E5673] max-w-2xl">
            {isSd
              ? 'سگنيفائي سان انگريزي ۽ سنڌيءَ ۾ ڳالهايو، جملن جو لفظ به لفظ ترجمو "ڪيئن ۽ ڇو" سميت ڏسو، يا بنا ڪوڊ لکڻ جي پنهنجا لفظ ۽ جملا آف لائين شامل ڪريو.'
              : 'Chat with Signify AI, translate sentences or paragraphs with bilingual How & Why + word-by-word explanations, and add custom offline vocabulary without touching code.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportLearnings}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-[#4338CA]" />
          <span>{isSd ? 'آف لائين پيڪ ڊائونلوڊ' : 'Export Offline Pack'}</span>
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

      {/* Two-Zone Signify Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Interactive Zone */}
        <section className="lg:col-span-8 rounded-2xl border border-[#DFE4F0] bg-white overflow-hidden">
          {/* Segmented Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#DFE4F0] bg-[#F8F9FC]">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EEF1F8]">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'chat'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{isSd ? 'سگنيفائي چيٽ' : 'Signify Chat'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('translate')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'translate'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{isSd ? 'مترجم (ڪيئن ۽ ڇو)' : 'Translator (How & Why)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('add-data')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'add-data'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>{isSd ? 'آف لائين ڊيٽا وڌايو' : 'Add Offline Data'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap tabular-nums flex items-center gap-1.5 ${
                  activeTab === 'library'
                    ? 'bg-white text-[#4338CA] shadow-xs'
                    : 'text-[#4E5673] hover:text-[#14182B]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  {isSd ? 'محفوظ ذخيرو' : 'Saved Library'} (
                  {student.learnedQuizzes.length + student.learnedSentences.length})
                </span>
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

          {/* TAB 1: SIGNIFY CHAT */}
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
                    <Sparkles className="h-7 w-7 text-[#4338CA] mx-auto" />
                    <p className="font-display text-base font-bold text-[#14182B]">
                      {isSd
                        ? 'سگنيفائي اي آءِ استاد سان ڳالهه ٻولهه شروع ڪريو'
                        : 'Chat with Signify AI (Bilingual English + Sindhi)'}
                    </p>
                    <p className="text-xs text-[#4E5673] max-w-md mx-auto">
                      Every reply silently extracts new Sindhi word meanings, bilingual sentences, and quiz checks into your offline device memory.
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
                          {msg.role === 'user' ? 'You' : 'Signify AI'}
                        </span>
                        {msg.role === 'tutor' && speechAvailable && (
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
                            Auto-saved offline: {msg.extractedWordsCount || 0} words ·{' '}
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
                    <span>Signify is thinking in English &amp; Sindhi and saving learnings offline...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Form */}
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
                      ? 'Ask Signify a grammar question, request examples, or explain a rule...'
                      : 'Offline search: type a word or topic to search your saved learnings...'
                  }
                  className="flex-1 min-h-[46px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2.5 text-sm text-[#14182B] focus:outline-none focus:border-[#4338CA]"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !promptInput.trim()}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" />
                  <span>{isAiOnline ? 'Ask Signify' : 'Search Offline'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: DEEP TRANSLATOR (WORD-BY-WORD + SENTENCE-BY-SENTENCE + HOW & WHY) */}
          {activeTab === 'translate' && (
            <div className="p-5 space-y-6">
              {/* Direction + Samples */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8] w-fit">
                  {(
                    [
                      { id: 'auto', label: 'Auto Detect' },
                      { id: 'en-to-sd', label: 'EN → سنڌي' },
                      { id: 'sd-to-en', label: 'سنڌي → EN' },
                    ] as const
                  ).map((dir) => (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => setTranslateDirection(dir.id)}
                      className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                        translateDirection === dir.id
                          ? 'bg-white text-[#4338CA] shadow-xs'
                          : 'text-[#4E5673] hover:text-[#14182B]'
                      }`}
                    >
                      {dir.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {TRANSLATOR_SAMPLES.map((sample, idx) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => handleTranslate(sample)}
                      className="rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] px-2.5 py-1 text-[11px] font-medium text-[#4E5673] hover:border-[#4338CA] hover:text-[#4338CA] cursor-pointer"
                    >
                      Try Sample {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Box */}
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={translateInput}
                  onChange={(e) => setTranslateInput(e.target.value)}
                  placeholder="Type or paste an English or Sindhi sentence or paragraph... Signify translates sentence by sentence, word by word, and explains How & Why in both languages."
                  className="w-full rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3.5 text-sm text-[#14182B] focus:outline-none focus:border-[#4338CA]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#4E5673]">
                    {isAiOnline
                      ? 'Online: full Signify contextual analysis + silent offline auto-save'
                      : 'Offline: checks saved Signify translations + local dictionary & grammar rules'}
                  </span>
                  <button
                    type="button"
                    disabled={translateLoading || !translateInput.trim()}
                    onClick={() => handleTranslate()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer"
                  >
                    {translateLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Languages className="h-4 w-4" />
                    )}
                    <span>
                      {translateLoading
                        ? 'Analyzing Sentences & Words...'
                        : 'Translate & Explain (How & Why)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Active Translation Output */}
              {translationResult && (
                <div className="space-y-5 pt-4 border-t border-[#EEF1F8]">
                  {/* Full Passage Result & Overall How & Why */}
                  <div className="rounded-xl border border-[#C7D2FE] bg-[#F8F9FC] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#059669]">
                        {translationResult.badgeText}
                      </span>
                      {speechAvailable && (
                        <button
                          type="button"
                          onClick={() =>
                            speakWordOffline(
                              translationResult.sourceLang === 'en'
                                ? translationResult.sourceText
                                : translationResult.fullTranslation,
                              0.85
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen English</span>
                        </button>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#DFE4F0] bg-white p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4E5673] mb-1.5">
                        Complete Translation
                      </div>
                      <TappableSentence
                        text={translationResult.fullTranslation}
                        lang={translationResult.sourceLang === 'en' ? 'sd' : 'en'}
                        onTapWord={onTapWord}
                        activeToken={activeToken}
                        className="text-base md:text-lg font-semibold text-[#14182B]"
                      />
                    </div>

                    {/* Overall How & Why Box */}
                    <div className="rounded-xl border border-[#DFE4F0] bg-white p-4 space-y-2">
                      <div className="text-xs font-bold text-[#4338CA]">
                        How &amp; Why This Meaning Fits (انگريزي + سنڌي وضاحت)
                      </div>
                      <p className="text-xs md:text-sm text-[#14182B] leading-relaxed">
                        {translationResult.overallHowAndWhyEn}
                      </p>
                      <p
                        dir="rtl"
                        lang="sd"
                        className="font-sindhi text-sm md:text-base text-[#4338CA] text-right leading-relaxed pt-1 border-t border-[#EEF1F8]"
                      >
                        {translationResult.overallHowAndWhySd}
                      </p>
                    </div>
                  </div>

                  {/* Sentence-by-Sentence + Word-by-Word Cards */}
                  <div className="space-y-4">
                    <h3 className="font-display text-sm font-bold text-[#14182B]">
                      Sentence-by-Sentence &amp; Word-by-Word Breakdown (
                      {translationResult.sentences.length})
                    </h3>

                    {translationResult.sentences.map((sent, idx) => (
                      <div
                        key={`${sent.original}-${idx}`}
                        className="rounded-xl border border-[#DFE4F0] bg-white p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#4338CA]">
                            Sentence {idx + 1} · {sent.topic} · L{sent.level}
                          </span>
                          {speechAvailable && (
                            <button
                              type="button"
                              onClick={() =>
                                speakWordOffline(
                                  translationResult.sourceLang === 'en'
                                    ? sent.original
                                    : sent.translation,
                                  0.85
                                )
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Listen</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="rounded-lg bg-[#F8F9FC] border border-[#EEF1F8] p-3">
                            <div className="text-[11px] font-medium text-[#4E5673] mb-1">Original</div>
                            <TappableSentence
                              text={sent.original}
                              lang={translationResult.sourceLang}
                              onTapWord={onTapWord}
                              activeToken={activeToken}
                              className="text-sm font-semibold text-[#14182B]"
                            />
                          </div>
                          <div className="rounded-lg bg-[#F8F9FC] border border-[#EEF1F8] p-3">
                            <div className="text-[11px] font-medium text-[#4E5673] mb-1">
                              Translation
                            </div>
                            <TappableSentence
                              text={sent.translation}
                              lang={translationResult.sourceLang === 'en' ? 'sd' : 'en'}
                              onTapWord={onTapWord}
                              activeToken={activeToken}
                              className="text-sm font-semibold text-[#4338CA]"
                            />
                          </div>
                        </div>

                        {/* Sentence-Level How & Why */}
                        <div className="rounded-lg bg-[#EEF1F8]/60 p-3 space-y-1.5">
                          <div className="text-[11px] font-bold text-[#14182B]">
                            Why this sentence structure works:
                          </div>
                          <p className="text-xs text-[#14182B] leading-relaxed">{sent.howAndWhyEn}</p>
                          <p
                            dir="rtl"
                            lang="sd"
                            className="font-sindhi text-sm text-[#4338CA] text-right leading-relaxed"
                          >
                            {sent.howAndWhySd}
                          </p>
                        </div>

                        {/* Word-by-Word Cards */}
                        {sent.wordBreakdown && sent.wordBreakdown.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-[11px] font-semibold text-[#4E5673]">
                              Word-by-Word Meanings &amp; Contextual Role ({sent.wordBreakdown.length})
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {sent.wordBreakdown.map((wb, wIdx) => (
                                <div
                                  key={`${wb.word}-${wIdx}`}
                                  className="rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] p-2.5 space-y-1"
                                >
                                  <div className="flex items-baseline justify-between gap-2">
                                    <span className="font-semibold text-sm text-[#14182B]">
                                      {wb.word}
                                    </span>
                                    <span className="text-[11px] font-medium text-[#4E5673]">
                                      {wb.pos}
                                    </span>
                                  </div>
                                  <div
                                    dir={translationResult.sourceLang === 'en' ? 'rtl' : 'ltr'}
                                    className={`text-sm font-semibold text-[#4338CA] ${
                                      translationResult.sourceLang === 'en'
                                        ? 'font-sindhi text-right'
                                        : ''
                                    }`}
                                  >
                                    {wb.meaning}
                                  </div>
                                  <p className="text-[11px] text-[#4E5673] leading-snug">
                                    {wb.whyInSentenceEn}
                                  </p>
                                  {wb.whyInSentenceSd && (
                                    <p
                                      dir="rtl"
                                      lang="sd"
                                      className="font-sindhi text-xs text-[#14182B] text-right leading-snug"
                                    >
                                      {wb.whyInSentenceSd}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved Rich Translations History (Works Offline) */}
              {(student.learnedTranslations || []).length > 0 && (
                <div className="pt-4 border-t border-[#EEF1F8] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#14182B]">
                      Saved Offline Translations ({student.learnedTranslations.length})
                    </h3>
                    <span className="text-xs text-[#4E5673]">
                      Tap any saved item to reopen word-by-word notes offline
                    </span>
                  </div>
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {student.learnedTranslations.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 flex items-start justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setTranslateInput(item.sourceText);
                            setTranslationResult({
                              sourceText: item.sourceText,
                              sourceLang: item.sourceLang,
                              fullTranslation: item.fullTranslation,
                              overallHowAndWhyEn: item.overallHowAndWhyEn,
                              overallHowAndWhySd: item.overallHowAndWhySd,
                              sentences: item.sentences,
                              badgeText: `Saved Offline (${item.createdAt})`,
                            });
                          }}
                          className="text-left flex-1 min-w-0 cursor-pointer space-y-1"
                        >
                          <div className="text-xs font-semibold text-[#14182B] truncate">
                            {item.sourceText}
                          </div>
                          <div
                            dir={item.sourceLang === 'en' ? 'rtl' : 'ltr'}
                            className={`text-xs text-[#4338CA] truncate ${
                              item.sourceLang === 'en' ? 'font-sindhi text-right' : ''
                            }`}
                          >
                            {item.fullTranslation}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLearnedTranslation(item.id)}
                          className="text-[#4E5673] hover:text-[#F43F5E] p-1 cursor-pointer shrink-0"
                          title="Delete saved translation"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ZERO-CODE OFFLINE DATA ADDER */}
          {activeTab === 'add-data' && (
            <div className="p-5 space-y-6">
              <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-1">
                <h2 className="font-display text-sm font-bold text-[#14182B]">
                  Expand App Offline Memory Without Writing Code
                </h2>
                <p className="text-xs text-[#4E5673]">
                  Everything added below saves immediately to your device and works offline in Inline Meanings, Word Helper, Translation Arena, and Daily Tests.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Form 1: Add Word & Meaning */}
                <form
                  onSubmit={handleAddCustomWordSubmit}
                  className="rounded-xl border border-[#DFE4F0] bg-white p-4 space-y-3"
                >
                  <div className="text-sm font-bold text-[#14182B]">1. Add Custom Word Meaning</div>
                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      value={newWordEn}
                      onChange={(e) => setNewWordEn(e.target.value)}
                      placeholder="English word or phrase (e.g. diligent)"
                      className="w-full min-h-[40px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      dir="rtl"
                      value={newWordSd}
                      onChange={(e) => setNewWordSd(e.target.value)}
                      placeholder="سنڌي معنيٰ (مثال: محنتي)"
                      className="w-full min-h-[40px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-sm font-sindhi text-right"
                    />
                    <select
                      value={newWordPos}
                      onChange={(e) => setNewWordPos(e.target.value)}
                      className="w-full min-h-[40px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-xs"
                    >
                      <option value="Verb">Verb (فعل)</option>
                      <option value="Noun">Noun (اسم)</option>
                      <option value="Adjective">Adjective (صفت)</option>
                      <option value="Adverb">Adverb (ظرف)</option>
                      <option value="Phrase">Phrase (جملو/محاورو)</option>
                    </select>
                    <input
                      type="text"
                      value={newWordExEn}
                      onChange={(e) => setNewWordExEn(e.target.value)}
                      placeholder="Optional English example sentence"
                      className="w-full min-h-[38px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={newWordExSd}
                      onChange={(e) => setNewWordExSd(e.target.value)}
                      placeholder="اختياري سنڌي مثال"
                      className="w-full min-h-[38px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-sm font-sindhi text-right"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[42px] rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Save Word to Offline Memory</span>
                  </button>
                </form>

                {/* Form 2: Add Sentence + How & Why */}
                <form
                  onSubmit={handleAddCustomSentenceSubmit}
                  className="rounded-xl border border-[#DFE4F0] bg-white p-4 space-y-3"
                >
                  <div className="text-sm font-bold text-[#14182B]">
                    2. Add Sentence + How &amp; Why Note
                  </div>
                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      value={newSentEn}
                      onChange={(e) => setNewSentEn(e.target.value)}
                      placeholder="English sentence (e.g. She respects her teachers.)"
                      className="w-full min-h-[40px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      dir="rtl"
                      value={newSentSd}
                      onChange={(e) => setNewSentSd(e.target.value)}
                      placeholder="سنڌي ترجمو (مثال: هوءَ پنهنجن استادن جو احترام ڪري ٿي.)"
                      className="w-full min-h-[40px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-2 text-sm font-sindhi text-right"
                    />
                    <input
                      type="text"
                      value={newSentTopic}
                      onChange={(e) => setNewSentTopic(e.target.value)}
                      placeholder="Topic (e.g. Present Simple, School)"
                      className="w-full min-h-[38px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={newSentWhyEn}
                      onChange={(e) => setNewSentWhyEn(e.target.value)}
                      placeholder="How & Why (EN): e.g. 'respects' ends in -s for singular she"
                      className="w-full min-h-[38px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={newSentWhySd}
                      onChange={(e) => setNewSentWhySd(e.target.value)}
                      placeholder="ڪيئن ۽ ڇو (سنڌي وضاحت)"
                      className="w-full min-h-[38px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-sm font-sindhi text-right"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[42px] rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Save Sentence Offline</span>
                  </button>
                </form>
              </div>

              {/* Section 3: Bulk Paste Lines */}
              <div className="rounded-xl border border-[#DFE4F0] bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-[#14182B]">
                    3. Bulk Paste Words or Sentences
                  </div>
                  <span className="text-[11px] text-[#4E5673]">
                    Format: <code className="font-mono">word = سنڌي معنيٰ</code> or{' '}
                    <code className="font-mono">English sentence | سنڌي جملو</code>
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`honest = ايماندار\ncourage = همت\nWe must protect our environment. | اسان کي پنهنجي ماحول جي حفاظت ضرور ڪرڻ گهرجي.`}
                  className="w-full rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3 text-xs text-[#14182B]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={!bulkText.trim()}
                    onClick={handleBulkImportSubmit}
                    className="min-h-[40px] rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] disabled:opacity-50 cursor-pointer"
                  >
                    Import Pasted Lines Offline
                  </button>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      onChange={handleJsonFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-2 text-xs font-semibold text-[#14182B] hover:border-[#4338CA] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#4338CA]" />
                      <span>Import JSON Pack</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SAVED QUIZZES & SENTENCES LIBRARY */}
          {activeTab === 'library' && (
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-2 p-1 rounded-xl bg-[#EEF1F8] w-fit">
                <button
                  type="button"
                  onClick={() => setLibrarySubTab('quizzes')}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer tabular-nums ${
                    librarySubTab === 'quizzes'
                      ? 'bg-white text-[#4338CA] shadow-xs'
                      : 'text-[#4E5673]'
                  }`}
                >
                  Saved Quizzes ({student.learnedQuizzes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLibrarySubTab('sentences')}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer tabular-nums ${
                    librarySubTab === 'sentences'
                      ? 'bg-white text-[#4338CA] shadow-xs'
                      : 'text-[#4E5673]'
                  }`}
                >
                  Saved Sentences ({student.learnedSentences.length})
                </button>
              </div>

              {librarySubTab === 'quizzes' && (
                <>
                  {!activeQuiz ? (
                    <div className="rounded-xl border border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-8 text-center space-y-3">
                      <Sparkles className="h-7 w-7 text-[#4338CA] mx-auto" />
                      <p className="font-display text-base font-bold text-[#14182B]">
                        No saved quizzes yet
                      </p>
                      <p className="text-xs text-[#4E5673] max-w-md mx-auto">
                        Chat with Signify or click &ldquo;Quiz Me on Weak Topics&rdquo; to generate personalized offline quizzes from your learnings.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                        <span className="font-semibold text-[#4338CA]">
                          {activeQuiz.topic} ·{' '}
                          {activeQuiz.source === 'generated'
                            ? 'From Your Learnings'
                            : 'From Signify Chat'}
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
                          <p
                            dir="rtl"
                            lang="sd"
                            className="font-sindhi text-base text-[#4E5673] text-right"
                          >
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
                              {quizFeedback.correct
                                ? 'Correct! +10 pts'
                                : 'Saved to Mistake Notebook'}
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
                            <p
                              dir="rtl"
                              lang="sd"
                              className="font-sindhi text-sm text-[#4E5673] text-right"
                            >
                              {quizFeedback.explanationSd}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {librarySubTab === 'sentences' && (
                <>
                  {student.learnedSentences.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DFE4F0] bg-[#F8F9FC] p-8 text-center space-y-2">
                      <BookOpen className="h-7 w-7 text-[#4338CA] mx-auto" />
                      <p className="font-display text-base font-bold text-[#14182B]">
                        No saved sentences yet
                      </p>
                      <p className="text-xs text-[#4E5673] max-w-md mx-auto">
                        Sentences translated with Signify or added manually appear here and inside the Translation Arena, Sentence Library, and Daily Tests.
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
                </>
              )}
            </div>
          )}
        </section>

        {/* Right Control Deck: Offline Memory + Build From My Learnings */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#14182B]">
              {isSd ? 'توهان جي سکيا مان نئون مواد ٺاهيو' : 'Offline Memory & Practice Builder'}
            </h2>
            <p className="mt-1 text-xs text-[#4E5673] leading-relaxed">
              {isSd
                ? 'سگنيفائي توهان جي محفوظ لفظن، ترجمن ۽ غلطين مان نوان سوال ۽ جملا ٺاهي آف لائين محفوظ ڪري ٿي.'
                : 'Signify uses your saved words, translations, and open mistakes to create personalized practice that runs offline.'}
            </p>
          </div>

          {/* Live Device Memory Tallies */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3">
              <div className="text-[#4E5673]">Dictionary Words</div>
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
              <div className="text-[#4E5673]">Rich Translations</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#059669] tabular-nums">
                {(student.learnedTranslations || []).length}
              </div>
            </div>
            <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-3">
              <div className="text-[#4E5673]">Quizzes / Mistakes</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#F43F5E] tabular-nums">
                {student.learnedQuizzes.length} / {openMistakes.length}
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
                onClick={() => onNavigate('word-bank')}
                className="text-[#4338CA] font-semibold hover:underline cursor-pointer"
              >
                Word Bank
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
